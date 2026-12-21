import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  CheckCircle2,
  Gauge,
  Grid2x2,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { interpolate, useI18n } from "@/lib/i18n";
import { speak, speakSlow, type SpeakLang } from "@/lib/speak";
import { recordGameResult } from "@/lib/game-records";
import {
  buildDynamicJpAudioPairs,
  loadJpMistakeIds,
  recordJpCurriculumOutcome,
  type DynamicAudioPairSeed,
} from "@/lib/jp-game-deck";
import { loadRoomProgress } from "@/lib/language-progress";

type MemoryTrack = "jp" | "en";
type GamePhase = "TITLE_MENU" | "PLAYING" | "ROUND_SUMMARY";

type PairSeed = DynamicAudioPairSeed;

interface MemoryCard {
  uid: string;
  pairId: string;
  curriculumId?: string;
  kind: "native" | "meaning";
  text: string;
  textEn?: string;
  speakText?: string;
}

const PREF_SOUND_KEY = "ogd:pref:sound";

const PAIRS_BY_TRACK: Record<MemoryTrack, { lang: SpeakLang; pairs: PairSeed[] }> = {
  jp: {
    lang: "ja-JP",
    pairs: [
      {
        id: "jp1",
        native: "こんにちは",
        meaning: "مرحباً",
        meaningEn: "Hello",
        speakText: "こんにちは",
      },
      {
        id: "jp2",
        native: "ありがとう",
        meaning: "شكراً",
        meaningEn: "Thank you",
        speakText: "ありがとう",
      },
      {
        id: "jp3",
        native: "すみません",
        meaning: "عذراً",
        meaningEn: "Excuse me",
        speakText: "すみません",
      },
      {
        id: "jp4",
        native: "ともだち",
        meaning: "صديق",
        meaningEn: "Friend",
        speakText: "ともだち",
      },
      {
        id: "jp5",
        native: "がくせい",
        meaning: "طالب",
        meaningEn: "Student",
        speakText: "がくせい",
      },
      { id: "jp6", native: "まんが", meaning: "مانغا", meaningEn: "Manga", speakText: "まんが" },
      { id: "jp7", native: "あした", meaning: "غداً", meaningEn: "Tomorrow", speakText: "あした" },
      {
        id: "jp8",
        native: "すき",
        meaning: "أحب / مفضل",
        meaningEn: "Like / Favorite",
        speakText: "すき",
      },
    ],
  },
  en: {
    lang: "en-US",
    pairs: [
      {
        id: "en1",
        native: "Chapter",
        meaning: "فصل",
        meaningEn: "A book or manga section",
        speakText: "Chapter",
      },
      {
        id: "en2",
        native: "Hero",
        meaning: "بطل",
        meaningEn: "Main brave protagonist",
        speakText: "Hero",
      },
      {
        id: "en3",
        native: "Shadow",
        meaning: "ظل",
        meaningEn: "Dark shape from light",
        speakText: "Shadow",
      },
      {
        id: "en4",
        native: "Knight",
        meaning: "فارس",
        meaningEn: "Armored warrior",
        speakText: "Knight",
      },
      {
        id: "en5",
        native: "Subtitle",
        meaning: "ترجمة نصية",
        meaningEn: "On-screen captions",
        speakText: "Subtitle",
      },
      {
        id: "en6",
        native: "Episode",
        meaning: "حلقة",
        meaningEn: "Single series installment",
        speakText: "Episode",
      },
      {
        id: "en7",
        native: "Tomorrow",
        meaning: "غداً",
        meaningEn: "The day after today",
        speakText: "Tomorrow",
      },
      {
        id: "en8",
        native: "Journey",
        meaning: "رحلة",
        meaningEn: "Long travel or adventure",
        speakText: "Journey",
      },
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
  let chosen: PairSeed[];
  if (track === "jp") {
    const practicedSet = new Set(loadRoomProgress("jp").practicedIds);
    const mistakeSet = new Set(loadJpMistakeIds());
    const dynamicPairs = buildDynamicJpAudioPairs(practicedSet, mistakeSet, 6);
    chosen = dynamicPairs.length >= 6 ? dynamicPairs : shuffle(PAIRS_BY_TRACK.jp.pairs).slice(0, 6);
  } else {
    chosen = shuffle(PAIRS_BY_TRACK[track].pairs).slice(0, 6);
  }

  const cards: MemoryCard[] = chosen.flatMap((pair) => [
    {
      uid: `${pair.id}-n`,
      pairId: pair.id,
      curriculumId: pair.curriculumId,
      kind: "native" as const,
      text: pair.native,
      speakText: pair.speakText,
    },
    {
      uid: `${pair.id}-m`,
      pairId: pair.id,
      curriculumId: pair.curriculumId,
      kind: "meaning" as const,
      text: pair.meaning,
      textEn: pair.meaningEn,
      speakText: pair.speakText,
    },
  ]);
  return shuffle(cards);
}

export default function AudioMatchGame({ onClose }: { onClose: () => void }) {
  useScrollLock(true);
  const { dict, locale } = useI18n();
  const mg = dict.rooms.miniGames;
  const am = mg.audioMatch;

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
  const [slowMode, setSlowMode] = useState(false);
  const [newlyPracticedCount, setNewlyPracticedCount] = useState(0);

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
    const result = recordGameResult("g_match", score);
    if (result.isNewGameBest) {
      setIsNewBest(true);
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
    setNewlyPracticedCount(0);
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

  const pronounce = useCallback(
    (text?: string) => {
      if (!soundOn || !text) return;
      if (slowMode) speakSlow(text, lang);
      else speak(text, lang);
    },
    [soundOn, slowMode, lang],
  );

  const handleFlip = (card: MemoryCard) => {
    if (phase !== "PLAYING") return;
    if (matchedPairs.includes(card.pairId)) {
      pronounce(card.speakText);
      return;
    }
    if (lockRef.current || flippedUids.includes(card.uid)) return;

    if (card.kind === "native") {
      pronounce(card.speakText);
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
      if (second.kind === "meaning") {
        pronounce(second.speakText);
      }
      if (second.curriculumId) {
        const outcome = recordJpCurriculumOutcome({
          itemId: second.curriculumId,
          correct: true,
        });
        if (outcome.newlyPracticed) {
          setNewlyPracticedCount((c) => c + 1);
        }
      }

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
        role="dialog"
        aria-modal="true"
        aria-label={am.dialogAria}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lr-quiz-head">
          <div className="lr-quiz-head-start">
            <Grid2x2 size={18} className="lr-icon-ink" aria-hidden="true" />
            <div className="lr-quiz-title">{am.title}</div>
          </div>
          <div className="lr-quiz-head-actions">
            <button
              type="button"
              className={`lr-quiz-icon-btn ${soundOn ? "active" : ""}`}
              onClick={toggleSound}
              aria-label={soundOn ? mg.muteAria : mg.unmuteAria}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button
              type="button"
              className="lr-quiz-icon-btn"
              onClick={onClose}
              aria-label={mg.closeAria}
            >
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
              <h3>{am.heroTitle}</h3>
              <p>{am.heroDesc}</p>
            </div>

            <div className="gr-track-label">{am.chooseLang}</div>
            <div className="gr-track-capsule" role="radiogroup" aria-label={am.chooseLang}>
              {(
                [
                  ["jp", am.jpTrack],
                  ["en", am.enTrack],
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
              <Play size={17} aria-hidden="true" />
              <span>{am.startBtn}</span>
            </button>
          </div>
        )}

        {phase === "PLAYING" && (
          <div className="lr-quiz-body">
            <div className="gr-hud-strip tabular-nums">
              <span>{interpolate(am.pairsProgress, { matched: matchedPairs.length })}</span>
              <span>{interpolate(am.movesProgress, { moves })}</span>
              <span>{interpolate(am.timeProgress, { sec: elapsedSec })}</span>
              <button
                type="button"
                className={`gr-hud-slow-btn ${slowMode ? "active" : ""}`}
                aria-pressed={slowMode}
                onClick={() => setSlowMode((v) => !v)}
              >
                <Gauge size={14} aria-hidden="true" />
                <span>{mg.slowModeLabel}</span>
              </button>
            </div>

            <div className="gr-memory-grid">
              {deck.map((card) => {
                const matched = matchedPairs.includes(card.pairId);
                const revealed = matched || flippedUids.includes(card.uid);
                const mismatch = mismatchUids.includes(card.uid);
                const faceText = locale === "en" && card.textEn ? card.textEn : card.text;
                return (
                  <button
                    key={card.uid}
                    type="button"
                    className={`gr-memory-card ${revealed ? "revealed" : ""} ${matched ? "matched" : ""} ${mismatch ? "wrong" : ""}`}
                    onClick={() => handleFlip(card)}
                  >
                    {revealed ? (
                      <span className="gr-memory-face">
                        <span className="gr-memory-tag">
                          {card.kind === "native" ? am.tagSpeak : am.tagMeaning}
                        </span>
                        <strong>{faceText}</strong>
                        {matched && (
                          <CheckCircle2 size={14} className="gr-match-icon" aria-hidden="true" />
                        )}
                      </span>
                    ) : (
                      <span className="gr-memory-back" aria-hidden="true">
                        {am.cardBackMark}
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
              {isNewBest && <span className="lr-new-record">{mg.newRecord}</span>}
              <h3>{am.resultTitle}</h3>
              <p>{mg.pointsAddedNote}</p>
              {newlyPracticedCount > 0 && (
                <div className="lr-sync-badge">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>
                    {interpolate(mg.curriculumSyncedNote, { count: newlyPracticedCount })}
                  </span>
                </div>
              )}
            </div>

            <div className="lr-result-stats tabular-nums">
              <div className="lr-stat-box">
                <span className="lr-stat-label">{mg.scoreLabel}</span>
                <strong className="lr-stat-val lr-stat-val-accent">{finalScore}</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">{mg.attemptsLabel}</span>
                <strong className="lr-stat-val">{moves}</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">{mg.accuracyLabel}</span>
                <strong className="lr-stat-val">{accuracy}%</strong>
              </div>
            </div>

            <div className="lr-result-actions">
              <button type="button" className="lr-quiz-restart" onClick={() => startSession(track)}>
                <RotateCcw size={16} aria-hidden="true" />
                <span>{am.newRoundBtn}</span>
              </button>
              <button type="button" className="lr-quiz-secondary" onClick={onClose}>
                {mg.closeBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
