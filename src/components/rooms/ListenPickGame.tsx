import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  CheckCircle2,
  Ear,
  Heart,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { speak, type SpeakLang } from "@/lib/speak";
import { recordLearningGameScore } from "@/lib/language-progress";

type TrackChoice = "jp" | "en" | "mix";
type GamePhase = "TITLE_MENU" | "PLAYING" | "ROUND_SUMMARY";

interface ListenQuestion {
  id: string;
  track: "jp" | "en";
  lang: SpeakLang;
  badge: string;
  speakText: string;
  targetDisplay: string;
  meaningAr: string;
  options: { label: string; sub?: string }[];
  correctIdx: number;
}

const PREF_SOUND_KEY = "ogd:pref:sound";
const GLOBAL_BEST_KEY = "otaka:games:best";
const TOTAL_ROUNDS = 8;

const LISTEN_POOL: ListenQuestion[] = [
  {
    id: "lp-jp-1",
    track: "jp",
    lang: "ja-JP",
    badge: "هيراغانا",
    speakText: "し",
    targetDisplay: "し (shi)",
    meaningAr: "الحرف الياباني し يُلفظ (shi)",
    options: [
      { label: "し", sub: "shi" },
      { label: "さ", sub: "sa" },
      { label: "つ", sub: "tsu" },
      { label: "ち", sub: "chi" },
    ],
    correctIdx: 0,
  },
  {
    id: "lp-jp-2",
    track: "jp",
    lang: "ja-JP",
    badge: "هيراغانا",
    speakText: "つ",
    targetDisplay: "つ (tsu)",
    meaningAr: "الحرف الياباني つ يُلفظ (tsu)",
    options: [
      { label: "す", sub: "su" },
      { label: "つ", sub: "tsu" },
      { label: "ぬ", sub: "nu" },
      { label: "ふ", sub: "fu" },
    ],
    correctIdx: 1,
  },
  {
    id: "lp-jp-3",
    track: "jp",
    lang: "ja-JP",
    badge: "تحية يومية",
    speakText: "おはようございます",
    targetDisplay: "おはようございます",
    meaningAr: "صباح الخير بصيغة مهذبة",
    options: [
      { label: "صباح الخير", sub: "Ohayou gozaimasu" },
      { label: "مساء الخير", sub: "Konbanwa" },
      { label: "لا أفهم", sub: "Wakarimasen" },
      { label: "أراك غداً", sub: "Mata ashita" },
    ],
    correctIdx: 0,
  },
  {
    id: "lp-jp-4",
    track: "jp",
    lang: "ja-JP",
    badge: "مفردات N5",
    speakText: "ありがとうございます",
    targetDisplay: "ありがとうございます",
    meaningAr: "شكراً جزيلاً",
    options: [
      { label: "عذراً / آسف", sub: "Sumimasen" },
      { label: "تشرّفت بلقائك", sub: "Hajimemashite" },
      { label: "شكراً جزيلاً", sub: "Arigatou gozaimasu" },
      { label: "كيف حالك؟", sub: "Ogenki desu ka" },
    ],
    correctIdx: 2,
  },
  {
    id: "lp-jp-5",
    track: "jp",
    lang: "ja-JP",
    badge: "كاتاكانا",
    speakText: "あにめ",
    targetDisplay: "アニメ (Anime)",
    meaningAr: "كلمة أنمي مكتوبة بنظام الكاتاكانا",
    options: [
      { label: "マンガ", sub: "Manga" },
      { label: "アニメ", sub: "Anime" },
      { label: "カメラ", sub: "Camera" },
      { label: "ゲーム", sub: "Game" },
    ],
    correctIdx: 1,
  },
  {
    id: "lp-jp-6",
    track: "jp",
    lang: "ja-JP",
    badge: "أرقام",
    speakText: "さん",
    targetDisplay: "三 · さん (San)",
    meaningAr: "الرقم ٣ باليابانية",
    options: [
      { label: "一 (١)", sub: "ichi" },
      { label: "二 (٢)", sub: "ni" },
      { label: "三 (٣)", sub: "san" },
      { label: "五 (٥)", sub: "go" },
    ],
    correctIdx: 2,
  },
  {
    id: "lp-en-1",
    track: "en",
    lang: "en-US",
    badge: "Phonics",
    speakText: "Shadow",
    targetDisplay: "Shadow (/ʃ/)",
    meaningAr: "تبدأ بالصوت المركّب sh بمعنى ظل",
    options: [
      { label: "Shadow", sub: "ظل · sh" },
      { label: "Chapter", sub: "فصل · ch" },
      { label: "Knight", sub: "فارس · kn" },
      { label: "Phone", sub: "هاتف · ph" },
    ],
    correctIdx: 0,
  },
  {
    id: "lp-en-2",
    track: "en",
    lang: "en-US",
    badge: "Phonics",
    speakText: "Knight",
    targetDisplay: "Knight (/naɪt/)",
    meaningAr: "حرف k صامت في البداية — تعني فارس",
    options: [
      { label: "Light", sub: "ضوء" },
      { label: "Knight", sub: "فارس" },
      { label: "Right", sub: "صحيح / يمين" },
      { label: "Height", sub: "ارتفاع" },
    ],
    correctIdx: 1,
  },
  {
    id: "lp-en-3",
    track: "en",
    lang: "en-US",
    badge: "Daily Phrase",
    speakText: "Could you repeat that please",
    targetDisplay: "Could you repeat that, please?",
    meaningAr: "هل يمكنك الإعادة من فضلك؟",
    options: [
      { label: "ما اسمك؟", sub: "What is your name?" },
      { label: "هل يمكنك الإعادة من فضلك؟", sub: "Could you repeat that?" },
      { label: "لا أفهم هذه الكلمة", sub: "I don't understand" },
      { label: "في أي ساعة يبدأ؟", sub: "What time does it start?" },
    ],
    correctIdx: 1,
  },
  {
    id: "lp-en-4",
    track: "en",
    lang: "en-US",
    badge: "Anime Vocab",
    speakText: "Subtitle",
    targetDisplay: "Subtitle",
    meaningAr: "الترجمة النصية أسفل الشاشة",
    options: [
      { label: "Dubbing", sub: "الدبلجة الصوتية" },
      { label: "Opening", sub: "شارة البداية" },
      { label: "Subtitle", sub: "الترجمة النصية" },
      { label: "Filler", sub: "حلقة حشو" },
    ],
    correctIdx: 2,
  },
  {
    id: "lp-en-5",
    track: "en",
    lang: "en-US",
    badge: "Prepositions",
    speakText: "On Friday",
    targetDisplay: "On Friday",
    meaningAr: "تُستخدم on قبل أيام الأسبوع",
    options: [
      { label: "In Friday", sub: "خطأ مع الأيام" },
      { label: "On Friday", sub: "يوم الجمعة" },
      { label: "At Friday", sub: "خطأ مع الأيام" },
      { label: "To Friday", sub: "إلى الجمعة" },
    ],
    correctIdx: 1,
  },
  {
    id: "lp-en-6",
    track: "en",
    lang: "en-US",
    badge: "Numbers",
    speakText: "Twenty",
    targetDisplay: "20 · Twenty",
    meaningAr: "العدد عشرون",
    options: [
      { label: "12 · Twelve", sub: "اثنا عشر" },
      { label: "20 · Twenty", sub: "عشرون" },
      { label: "50 · Fifty", sub: "خمسون" },
      { label: "100 · Hundred", sub: "مئة" },
    ],
    correctIdx: 1,
  },
];

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function playFx(ok: boolean, soundOn: boolean) {
  if (!soundOn || typeof window === "undefined") return;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = ok ? "sine" : "triangle";
    osc.frequency.setValueAtTime(ok ? 587 : 220, ctx.currentTime);
    if (ok) osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.19);
  } catch {
    // Ignore blocked audio context
  }
}

export default function ListenPickGame({ onClose }: { onClose: () => void }) {
  useScrollLock(true);

  const [phase, setPhase] = useState<GamePhase>("TITLE_MENU");
  const [track, setTrack] = useState<TrackChoice>("mix");
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.localStorage.getItem(PREF_SOUND_KEY) !== "false";
    } catch {
      return true;
    }
  });

  const [questions, setQuestions] = useState<ListenQuestion[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const speakTimeoutRef = useRef<number | null>(null);
  const currentQ = questions[roundIdx] ?? null;

  const persistBest = useCallback((finalScore: number) => {
    if (typeof window === "undefined") return;
    try {
      const prev = Number(window.localStorage.getItem(GLOBAL_BEST_KEY) || "0");
      if (finalScore > (Number.isFinite(prev) ? prev : 0)) {
        window.localStorage.setItem(GLOBAL_BEST_KEY, String(finalScore));
        setIsNewBest(true);
      }
      recordLearningGameScore(finalScore);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const startSession = useCallback((selectedTrack: TrackChoice) => {
    const filtered =
      selectedTrack === "mix"
        ? LISTEN_POOL
        : LISTEN_POOL.filter((item) => item.track === selectedTrack);
    const picked = shuffle(filtered).slice(0, Math.min(TOTAL_ROUNDS, filtered.length));
    setQuestions(picked);
    setRoundIdx(0);
    setLives(3);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setPickedIdx(null);
    setIsNewBest(false);
    setPhase("PLAYING");
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Auto-pronounce when a new round loads during active play
  useEffect(() => {
    if (phase !== "PLAYING" || !currentQ || !soundOn) return;
    if (speakTimeoutRef.current) window.clearTimeout(speakTimeoutRef.current);
    speakTimeoutRef.current = window.setTimeout(() => {
      speak(currentQ.speakText, currentQ.lang);
    }, 180);
    return () => {
      if (speakTimeoutRef.current) window.clearTimeout(speakTimeoutRef.current);
    };
  }, [phase, currentQ, soundOn]);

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

  const handleAnswer = (optIdx: number) => {
    if (!currentQ || pickedIdx !== null) return;
    setPickedIdx(optIdx);
    const ok = optIdx === currentQ.correctIdx;
    playFx(ok, soundOn);

    if (ok) {
      const nextStreak = streak + 1;
      const pts = 20 + Math.min(streak, 4) * 5;
      setScore((s) => s + pts);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectCount((c) => c + 1);
    } else {
      setStreak(0);
      setLives((l) => Math.max(0, l - 1));
    }
  };

  const handleNext = () => {
    if (lives <= 0 || roundIdx + 1 >= questions.length) {
      persistBest(score);
      setPhase("ROUND_SUMMARY");
      return;
    }
    setPickedIdx(null);
    setRoundIdx((i) => i + 1);
  };

  const accuracy = useMemo(() => {
    const answered = roundIdx + (pickedIdx !== null ? 1 : 0);
    if (answered <= 0) return 0;
    return Math.round((correctCount / answered) * 100);
  }, [correctCount, pickedIdx, roundIdx]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="lr-quiz-backdrop" onClick={onClose}>
      <div
        className="lr-quiz-modal theme-game-sky"
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-label="تحدي استمع واختر"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lr-quiz-head">
          <div className="lr-quiz-head-start">
            <Ear size={18} className="lr-icon-ink" aria-hidden="true" />
            <div className="lr-quiz-title">استمع واختر · تحدي الأذن</div>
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
                <Ear size={28} />
              </div>
              <h3>درّب أذنك على النطق الأصلي</h3>
              <p>استمع للكلمة أو الحرف المنطوق واختر البطاقة الصحيحة قبل نفاد القلوب الثلاثة.</p>
            </div>

            <div className="gr-track-label">اختر المسار اللغوي</div>
            <div className="gr-track-capsule" role="radiogroup" aria-label="اختر المسار اللغوي">
              {(
                [
                  ["mix", "مختلط (اليابانية + الإنجليزية)"],
                  ["jp", "اليابانية فقط"],
                  ["en", "الإنجليزية فقط"],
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
              <span>ابدأ تحدي الاستماع</span>
            </button>
          </div>
        )}

        {phase === "PLAYING" && currentQ && (
          <div className="lr-quiz-body">
            <div className="gr-hud-strip tabular-nums">
              <span>
                الجولة {roundIdx + 1} / {questions.length}
              </span>
              <span className="gr-hud-hearts" aria-label={`المحاولات المتبقية ${lives}`}>
                {[0, 1, 2].map((i) => (
                  <Heart key={i} size={15} className={`gcg-heart ${i < lives ? "on" : "off"}`} />
                ))}
              </span>
              <span className="gr-hud-score">
                <Zap size={14} aria-hidden="true" /> {score}
              </span>
            </div>

            <div className="gr-listen-stage">
              <div className="gr-listen-badge">
                {currentQ.badge} · {currentQ.track === "jp" ? "اليابانية" : "الإنجليزية"}
              </div>
              <button
                type="button"
                className="gr-listen-trigger"
                onClick={() => speak(currentQ.speakText, currentQ.lang)}
              >
                <Volume2 size={24} aria-hidden="true" />
                <span>استمع للنطق</span>
              </button>
              {pickedIdx !== null && (
                <div className="gr-listen-reveal">{currentQ.targetDisplay}</div>
              )}
            </div>

            <div className="lr-quiz-options">
              {currentQ.options.map((opt, idx) => {
                const answered = pickedIdx !== null;
                const isCorrect = idx === currentQ.correctIdx;
                const isChosen = idx === pickedIdx;
                let stateCls = "";
                if (answered) {
                  if (isCorrect) stateCls = "correct";
                  else if (isChosen) stateCls = "wrong";
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    className={`lr-quiz-option ${stateCls}`}
                    onClick={() => handleAnswer(idx)}
                  >
                    <div className="gr-opt-content">
                      <strong>{opt.label}</strong>
                      {opt.sub && <span>{opt.sub}</span>}
                    </div>
                    {answered && isCorrect && (
                      <CheckCircle2 size={17} className="gr-choice-icon-ok" aria-hidden="true" />
                    )}
                    {answered && isChosen && !isCorrect && (
                      <XCircle size={17} className="gr-choice-icon-miss" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {pickedIdx !== null && (
              <div className="lr-quiz-feedback">
                <div className="lr-quiz-explain">{currentQ.meaningAr}</div>
                <button type="button" className="lr-quiz-next" onClick={handleNext}>
                  {lives <= 0 || roundIdx + 1 >= questions.length
                    ? "عرض النتيجة"
                    : "الجولة التالية"}
                </button>
              </div>
            )}
          </div>
        )}

        {phase === "ROUND_SUMMARY" && (
          <div className="lr-quiz-result">
            <div className="lr-result-hero">
              <Award size={44} className="lr-quiz-trophy" aria-hidden="true" />
              {isNewBest && <span className="lr-new-record">رقم قياسي جديد!</span>}
              <h3>{lives > 0 ? "أحسنت! أذن لغوية حادّة" : "انتهت المحاولات — تدريب رائع"}</h3>
              <p>تمت إضافة النقاط إلى سجل التعلّم والملف الشخصي</p>
            </div>

            <div className="lr-result-stats tabular-nums">
              <div className="lr-stat-box">
                <span className="lr-stat-label">النقاط</span>
                <strong className="lr-stat-val lr-stat-val-accent">{score}</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">الدقة</span>
                <strong className="lr-stat-val">{accuracy}%</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">أطول سلسلة</span>
                <strong className="lr-stat-val">{bestStreak}</strong>
              </div>
            </div>

            <div className="lr-result-actions">
              <button type="button" className="lr-quiz-restart" onClick={() => startSession(track)}>
                <RotateCcw size={16} aria-hidden="true" />
                <span>العب مجدداً</span>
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
