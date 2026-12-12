import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  CheckCircle2,
  Grid2x2,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { speak, type SpeakLang } from "@/lib/speak";
import { recordLearningGameScore } from "@/lib/language-progress";

type MemoryTrack = "jp" | "en";
type GamePhase = "TITLE_MENU" | "PLAYING" | "ROUND_SUMMARY";

interface PairSeed {
  id: string;
  native: string;
  meaning: string;
  speakText: string;
}

interface MemoryCard {
  uid: string;
  pairId: string;
  kind: "native" | "meaning";
  text: string;
  speakText?: string;
}

const PREF_SOUND_KEY = "ogd:pref:sound";
const GLOBAL_BEST_KEY = "otaka:games:best";

const PAIRS_BY_TRACK: Record<MemoryTrack, { lang: SpeakLang; pairs: PairSeed[] }> = {
  jp: {
    lang: "ja-JP",
    pairs: [
      { id: "jp1", native: "こんにちは", meaning: "مرحباً", speakText: "こんにちは" },
      { id: "jp2", native: "ありがとう", meaning: "شكراً", speakText: "ありがとう" },
      { id: "jp3", native: "すみません", meaning: "عذراً", speakText: "すみません" },
      { id: "jp4", native: "ともだち", meaning: "صديق", speakText: "ともだち" },
      { id: "jp5", native: "がくせい", meaning: "طالب", speakText: "がくせい" },
      { id: "jp6", native: "まんが", meaning: "مانغا", speakText: "まんが" },
      { id: "jp7", native: "あした", meaning: "غداً", speakText: "あした" },
      { id: "jp8", native: "すき", meaning: "أحب / مفضل", speakText: "すき" },
    ],
  },
  en: {
    lang: "en-US",
    pairs: [
      { id: "en1", native: "Chapter", meaning: "فصل", speakText: "Chapter" },
      { id: "en2", native: "Hero", meaning: "بطل", speakText: "Hero" },
      { id: "en3", native: "Shadow", meaning: "ظل", speakText: "Shadow" },
      { id: "en4", native: "Knight", meaning: "فارس", speakText: "Knight" },
      { id: "en5", native: "Subtitle", meaning: "ترجمة نصية", speakText: "Subtitle" },
      { id: "en6", native: "Episode", meaning: "حلقة", speakText: "Episode" },
      { id: "en7", native: "Tomorrow", meaning: "غداً", speakText: "Tomorrow" },
      { id: "en8", native: "Journey", meaning: "رحلة", speakText: "Journey" },
    ],
  },
};

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(track: MemoryTrack): MemoryCard[] {
  const chosen = shuffle(PAIRS_BY_TRACK[track].pairs).slice(0, 6);
  const cards: MemoryCard[] = chosen.flatMap((pair) => [
    {
      uid: `${pair.id}-n`,
      pairId: pair.id,
      kind: "native" as const,
      text: pair.native,
      speakText: pair.speakText,
    },
    {
      uid: `${pair.id}-m`,
      pairId: pair.id,
      kind: "meaning" as const,
      text: pair.meaning,
    },
  ]);
  return shuffle(cards);
}

export default function AudioMatchGame({ onClose }: { onClose: () => void }) {
  useScrollLock(true);

  const [phase, setPhase] = useState<GamePhase>("TITLE_MENU");
  const [track, setTrack] = useState<MemoryTrack>("jp");
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.localStorage.getItem(PREF_SOUND_KEY) !== "false";
    } catch {
      return true;
    }
  });

  const [deck, setDeck] = useState<MemoryCard[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [mismatchUids, setMismatchUids] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finalScore, setFinalScore] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);

  const lockRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const pairTimerRef = useRef<number | null>(null);

  const lang = PAIRS_BY_TRACK[track].lang;

  useEffect(() => {
    if (phase !== "PLAYING") return;
    timerRef.current = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (pairTimerRef.current) window.clearTimeout(pairTimerRef.current);
    };
  }, [onClose]);

  const persistBest = useCallback((score: number) => {
    if (typeof window === "undefined") return;
    try {
      const prev = Number(window.localStorage.getItem(GLOBAL_BEST_KEY) || "0");
      if (score > (Number.isFinite(prev) ? prev : 0)) {
        window.localStorage.setItem(GLOBAL_BEST_KEY, String(score));
        setIsNewBest(true);
      }
      recordLearningGameScore(score);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const startSession = (selected: MemoryTrack) => {
    lockRef.current = false;
    setDeck(buildDeck(selected));
    setFlippedUids([]);
    setMatchedPairs([]);
    setMismatchUids([]);
    setMoves(0);
    setElapsedSec(0);
    setFinalScore(0);
    setIsNewBest(false);
    setPhase("PLAYING");
  };

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(PREF_SOUND_KEY, String(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const handleFlip = (card: MemoryCard) => {
    if (lockRef.current || phase !== "PLAYING") return;
    if (matchedPairs.includes(card.pairId) || flippedUids.includes(card.uid)) return;

    if (soundOn && card.speakText) {
      speak(card.speakText, lang);
    }

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length < 2) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);
    lockRef.current = true;

    const first = deck.find((c) => c.uid === nextFlipped[0]);
    const second = card;

    if (first && first.pairId === second.pairId) {
      const nextMatched = [...matchedPairs, second.pairId];
      setMatchedPairs(nextMatched);
      setFlippedUids([]);
      lockRef.current = false;

      if (nextMatched.length >= 6) {
        const computed = Math.max(
          80,
          220 - Math.max(0, nextMoves - 6) * 12 - Math.floor(elapsedSec / 3),
        );
        setFinalScore(computed);
        persistBest(computed);
        if (timerRef.current) window.clearInterval(timerRef.current);
        pairTimerRef.current = window.setTimeout(() => {
          setPhase("ROUND_SUMMARY");
        }, 420);
      }
      return;
    }

    setMismatchUids(nextFlipped);
    pairTimerRef.current = window.setTimeout(() => {
      setFlippedUids([]);
      setMismatchUids([]);
      lockRef.current = false;
    }, 680);
  };

  const accuracy = useMemo(() => {
    if (moves <= 0) return 100;
    return Math.min(100, Math.round((6 / moves) * 100));
  }, [moves]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="lr-quiz-backdrop" onClick={onClose}>
      <div
        className="lr-quiz-modal theme-game-green"
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-label="مطابقة الذاكرة الصوتية"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lr-quiz-head">
          <div className="lr-quiz-head-start">
            <Grid2x2 size={18} className="lr-icon-ink" aria-hidden="true" />
            <div className="lr-quiz-title">مطابقة الذاكرة الصوتية</div>
          </div>
          <div className="lr-quiz-head-actions">
            <button
              type="button"
              className={`lr-quiz-icon-btn ${soundOn ? "active" : ""}`}
              onClick={toggleSound}
              aria-label={soundOn ? "كتم الصوت" : "تشغيل الصوت"}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button type="button" className="lr-quiz-icon-btn" onClick={onClose} aria-label="إغلاق">
              <X size={17} />
            </button>
          </div>
        </div>

        {phase === "TITLE_MENU" && (
          <div className="lr-quiz-body">
            <div className="gr-learn-hero">
              <div className="gr-learn-hero-ico" aria-hidden="true">
                <Grid2x2 size={28} />
              </div>
              <h3>طابق الكلمة بمعناها مع النطق الفوري</h3>
              <p>اكشف البطاقات لربط 6 مفردات بمعانيها العربية بأقل عدد من المحاولات.</p>
            </div>

            <div className="gr-track-label">اختر اللغة</div>
            <div className="gr-track-capsule" role="radiogroup" aria-label="اختر اللغة">
              {(
                [
                  ["jp", "اليابانية (N5)"],
                  ["en", "الإنجليزية (A1-A2)"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={track === key}
                  className={`gr-track-btn ${track === key ? "active" : ""}`}
                  onClick={() => setTrack(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <button type="button" className="gr-start-primary" onClick={() => startSession(track)}>
              <Sparkles size={17} aria-hidden="true" />
              <span>ابدأ المطابقة</span>
            </button>
          </div>
        )}

        {phase === "PLAYING" && (
          <div className="lr-quiz-body">
            <div className="gr-hud-strip tabular-nums">
              <span>الأزواج: {matchedPairs.length} / 6</span>
              <span>المحاولات: {moves}</span>
              <span>الوقت: {elapsedSec}ث</span>
            </div>

            <div className="gr-memory-grid">
              {deck.map((card) => {
                const matched = matchedPairs.includes(card.pairId);
                const revealed = matched || flippedUids.includes(card.uid);
                const mismatch = mismatchUids.includes(card.uid);
                return (
                  <button
                    key={card.uid}
                    type="button"
                    disabled={matched}
                    className={`gr-memory-card ${revealed ? "revealed" : ""} ${matched ? "matched" : ""} ${mismatch ? "wrong" : ""}`}
                    onClick={() => handleFlip(card)}
                  >
                    {revealed ? (
                      <span className="gr-memory-face">
                        <span className="gr-memory-tag">
                          {card.kind === "native" ? "نطق" : "معنى"}
                        </span>
                        <strong>{card.text}</strong>
                        {matched && (
                          <CheckCircle2 size={14} className="gr-match-icon" aria-hidden="true" />
                        )}
                      </span>
                    ) : (
                      <span className="gr-memory-back" aria-hidden="true">
                        ؟
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {phase === "ROUND_SUMMARY" && (
          <div className="lr-quiz-result">
            <div className="lr-result-hero">
              <Award size={44} className="lr-quiz-trophy" aria-hidden="true" />
              {isNewBest && <span className="lr-new-record">رقم قياسي جديد!</span>}
              <h3>ممتاز! طابقت كل المفردات بنجاح</h3>
              <p>تمت إضافة النقاط إلى سجل التعلّم والملف الشخصي</p>
            </div>

            <div className="lr-result-stats tabular-nums">
              <div className="lr-stat-box">
                <span className="lr-stat-label">النقاط</span>
                <strong className="lr-stat-val lr-stat-val-accent">{finalScore}</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">المحاولات</span>
                <strong className="lr-stat-val">{moves}</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">الدقة</span>
                <strong className="lr-stat-val">{accuracy}%</strong>
              </div>
            </div>

            <div className="lr-result-actions">
              <button type="button" className="lr-quiz-restart" onClick={() => startSession(track)}>
                <RotateCcw size={16} aria-hidden="true" />
                <span>جولة جديدة</span>
              </button>
              <button type="button" className="lr-quiz-secondary" onClick={onClose}>
                إغلاق
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
