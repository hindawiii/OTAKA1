import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  CheckCircle2,
  Ear,
  Gauge,
  Heart,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { interpolate, useI18n } from "@/lib/i18n";
import { speak, speakSlow } from "@/lib/speak";
import { recordGameResult } from "@/lib/game-records";
import {
  buildDynamicJpListenPool,
  loadJpMistakeIds,
  recordJpCurriculumOutcome,
  type DynamicListenQuestion,
} from "@/lib/jp-game-deck";
import { loadRoomProgress } from "@/lib/language-progress";

type TrackChoice = "jp" | "en" | "mix";
type GamePhase = "TITLE_MENU" | "PLAYING" | "ROUND_SUMMARY";

type ListenQuestion = DynamicListenQuestion;

const PREF_SOUND_KEY = "ogd:pref:sound";
const TOTAL_ROUNDS = 8;

const LISTEN_POOL: ListenQuestion[] = [
  {
    id: "lp-jp-1",
    track: "jp",
    lang: "ja-JP",
    badge: "هيراغانا",
    badgeEn: "Hiragana",
    speakText: "し",
    targetDisplay: "し (shi)",
    meaningAr: "الحرف الياباني し يُلفظ (shi)",
    meaningEn: "The Japanese character し is pronounced (shi)",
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
    badgeEn: "Hiragana",
    speakText: "つ",
    targetDisplay: "つ (tsu)",
    meaningAr: "الحرف الياباني つ يُلفظ (tsu)",
    meaningEn: "The Japanese character つ is pronounced (tsu)",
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
    badgeEn: "Daily Greeting",
    speakText: "おはようございます",
    targetDisplay: "おはようございます",
    meaningAr: "صباح الخير بصيغة مهذبة",
    meaningEn: "Good morning (polite form)",
    options: [
      { label: "صباح الخير", sub: "Ohayou gozaimasu" },
      { label: "مساء الخير", sub: "Konbanwa" },
      { label: "لا أفهم", sub: "Wakarimasen" },
      { label: "أراك غداً", sub: "Mata ashita" },
    ],
    optionsEn: [
      { label: "Good morning", sub: "Ohayou gozaimasu" },
      { label: "Good evening", sub: "Konbanwa" },
      { label: "I don't understand", sub: "Wakarimasen" },
      { label: "See you tomorrow", sub: "Mata ashita" },
    ],
    correctIdx: 0,
  },
  {
    id: "lp-jp-4",
    track: "jp",
    lang: "ja-JP",
    badge: "مفردات N5",
    badgeEn: "N5 Vocab",
    speakText: "ありがとうございます",
    targetDisplay: "ありがとうございます",
    meaningAr: "شكراً جزيلاً",
    meaningEn: "Thank you very much",
    options: [
      { label: "عذراً / آسف", sub: "Sumimasen" },
      { label: "تشرّفت بلقائك", sub: "Hajimemashite" },
      { label: "شكراً جزيلاً", sub: "Arigatou gozaimasu" },
      { label: "كيف حالك؟", sub: "Ogenki desu ka" },
    ],
    optionsEn: [
      { label: "Excuse me / Sorry", sub: "Sumimasen" },
      { label: "Nice to meet you", sub: "Hajimemashite" },
      { label: "Thank you very much", sub: "Arigatou gozaimasu" },
      { label: "How are you?", sub: "Ogenki desu ka" },
    ],
    correctIdx: 2,
  },
  {
    id: "lp-jp-5",
    track: "jp",
    lang: "ja-JP",
    badge: "كاتاكانا",
    badgeEn: "Katakana",
    speakText: "あにめ",
    targetDisplay: "アニメ (Anime)",
    meaningAr: "كلمة أنمي مكتوبة بنظام الكاتاكانا",
    meaningEn: "The word Anime written in Katakana",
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
    badgeEn: "Numbers",
    speakText: "さん",
    targetDisplay: "三 · さん (San)",
    meaningAr: "الرقم ٣ باليابانية",
    meaningEn: "The number 3 in Japanese",
    options: [
      { label: "一 (١)", sub: "ichi" },
      { label: "二 (٢)", sub: "ni" },
      { label: "三 (٣)", sub: "san" },
      { label: "五 (٥)", sub: "go" },
    ],
    optionsEn: [
      { label: "一 (1)", sub: "ichi" },
      { label: "二 (2)", sub: "ni" },
      { label: "三 (3)", sub: "san" },
      { label: "五 (5)", sub: "go" },
    ],
    correctIdx: 2,
  },
  {
    id: "lp-en-1",
    track: "en",
    lang: "en-US",
    badge: "Phonics",
    badgeEn: "Phonics",
    speakText: "Shadow",
    targetDisplay: "Shadow (/ʃ/)",
    meaningAr: "تبدأ بالصوت المركّب sh بمعنى ظل",
    meaningEn: "Starts with the digraph /ʃ/ (sh) — dark shape from light",
    options: [
      { label: "Shadow", sub: "ظل · sh" },
      { label: "Chapter", sub: "فصل · ch" },
      { label: "Knight", sub: "فارس · kn" },
      { label: "Phone", sub: "هاتف · ph" },
    ],
    optionsEn: [
      { label: "Shadow", sub: "digraph · sh" },
      { label: "Chapter", sub: "digraph · ch" },
      { label: "Knight", sub: "silent · kn" },
      { label: "Phone", sub: "digraph · ph" },
    ],
    correctIdx: 0,
  },
  {
    id: "lp-en-2",
    track: "en",
    lang: "en-US",
    badge: "Phonics",
    badgeEn: "Phonics",
    speakText: "Knight",
    targetDisplay: "Knight (/naɪt/)",
    meaningAr: "حرف k صامت في البداية — تعني فارس",
    meaningEn: "Silent initial k (/naɪt/) — an armored warrior",
    options: [
      { label: "Light", sub: "ضوء" },
      { label: "Knight", sub: "فارس" },
      { label: "Right", sub: "صحيح / يمين" },
      { label: "Height", sub: "ارتفاع" },
    ],
    optionsEn: [
      { label: "Light", sub: "/laɪt/" },
      { label: "Knight", sub: "/naɪt/" },
      { label: "Right", sub: "/raɪt/" },
      { label: "Height", sub: "/haɪt/" },
    ],
    correctIdx: 1,
  },
  {
    id: "lp-en-3",
    track: "en",
    lang: "en-US",
    badge: "Daily Phrase",
    badgeEn: "Daily Phrase",
    speakText: "Could you repeat that please",
    targetDisplay: "Could you repeat that, please?",
    meaningAr: "هل يمكنك الإعادة من فضلك؟",
    meaningEn: "A polite way to ask someone to say something again",
    options: [
      { label: "ما اسمك؟", sub: "What is your name?" },
      { label: "هل يمكنك الإعادة من فضلك؟", sub: "Could you repeat that?" },
      { label: "لا أفهم هذه الكلمة", sub: "I don't understand" },
      { label: "في أي ساعة يبدأ؟", sub: "What time does it start?" },
    ],
    optionsEn: [
      { label: "What is your name?", sub: "Asking for someone's name" },
      { label: "Could you repeat that, please?", sub: "Asking to say it again" },
      { label: "I don't understand this word", sub: "Clarifying meaning" },
      { label: "What time does it start?", sub: "Asking about a schedule" },
    ],
    correctIdx: 1,
  },
  {
    id: "lp-en-4",
    track: "en",
    lang: "en-US",
    badge: "Anime Vocab",
    badgeEn: "Anime Vocab",
    speakText: "Subtitle",
    targetDisplay: "Subtitle",
    meaningAr: "الترجمة النصية أسفل الشاشة",
    meaningEn: "Translated captions shown at the bottom of the screen",
    options: [
      { label: "Dubbing", sub: "الدبلجة الصوتية" },
      { label: "Opening", sub: "شارة البداية" },
      { label: "Subtitle", sub: "الترجمة النصية" },
      { label: "Filler", sub: "حلقة حشو" },
    ],
    optionsEn: [
      { label: "Dubbing", sub: "Voice-over track" },
      { label: "Opening", sub: "Intro theme sequence" },
      { label: "Subtitle", sub: "On-screen text translation" },
      { label: "Filler", sub: "Non-canon side episode" },
    ],
    correctIdx: 2,
  },
  {
    id: "lp-en-5",
    track: "en",
    lang: "en-US",
    badge: "Prepositions",
    badgeEn: "Prepositions",
    speakText: "On Friday",
    targetDisplay: "On Friday",
    meaningAr: "تُستخدم on قبل أيام الأسبوع",
    meaningEn: "Use the preposition 'on' before days of the week",
    options: [
      { label: "In Friday", sub: "خطأ مع الأيام" },
      { label: "On Friday", sub: "يوم الجمعة" },
      { label: "At Friday", sub: "خطأ مع الأيام" },
      { label: "To Friday", sub: "إلى الجمعة" },
    ],
    optionsEn: [
      { label: "In Friday", sub: "Incorrect with days" },
      { label: "On Friday", sub: "Used with days of the week" },
      { label: "At Friday", sub: "Incorrect with days" },
      { label: "To Friday", sub: "Direction, not day" },
    ],
    correctIdx: 1,
  },
  {
    id: "lp-en-6",
    track: "en",
    lang: "en-US",
    badge: "Numbers",
    badgeEn: "Numbers",
    speakText: "Twenty",
    targetDisplay: "20 · Twenty",
    meaningAr: "العدد عشرون",
    meaningEn: "The number 20 (twenty)",
    options: [
      { label: "12 · Twelve", sub: "اثنا عشر" },
      { label: "20 · Twenty", sub: "عشرون" },
      { label: "50 · Fifty", sub: "خمسون" },
      { label: "100 · Hundred", sub: "مئة" },
    ],
    optionsEn: [
      { label: "12 · Twelve", sub: "/twelv/" },
      { label: "20 · Twenty", sub: "/ˈtwenti/" },
      { label: "50 · Fifty", sub: "/ˈfɪfti/" },
      { label: "100 · Hundred", sub: "/ˈhʌndrəd/" },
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
  const { dict, locale } = useI18n();
  const mg = dict.rooms.miniGames;
  const lp = mg.listenPick;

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
  const [newlyPracticedCount, setNewlyPracticedCount] = useState(0);

  const speakTimeoutRef = useRef<number | null>(null);
  const currentQ = questions[roundIdx] ?? null;

  const persistBest = useCallback((finalScore: number) => {
    const result = recordGameResult("g_listen", finalScore);
    if (result.isNewGameBest) {
      setIsNewBest(true);
    }
  }, []);

  const startSession = useCallback((selectedTrack: TrackChoice) => {
    const practicedSet = new Set(loadRoomProgress("jp").practicedIds);
    const mistakeSet = new Set(loadJpMistakeIds());
    const enPool = LISTEN_POOL.filter((item) => item.track === "en");

    let picked: ListenQuestion[];
    if (selectedTrack === "jp") {
      const dynamicJp = buildDynamicJpListenPool(practicedSet, mistakeSet, TOTAL_ROUNDS);
      picked =
        dynamicJp.length > 0
          ? dynamicJp
          : shuffle(LISTEN_POOL.filter((item) => item.track === "jp"));
    } else if (selectedTrack === "mix") {
      const dynamicJp = buildDynamicJpListenPool(practicedSet, mistakeSet, 4);
      const jpPart =
        dynamicJp.length > 0
          ? dynamicJp
          : shuffle(LISTEN_POOL.filter((item) => item.track === "jp")).slice(0, 4);
      const enPart = shuffle(enPool).slice(0, Math.max(0, TOTAL_ROUNDS - jpPart.length));
      picked = shuffle([...jpPart, ...enPart]);
    } else {
      picked = shuffle(enPool).slice(0, Math.min(TOTAL_ROUNDS, enPool.length));
    }

    setQuestions(picked);
    setRoundIdx(0);
    setLives(3);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setPickedIdx(null);
    setIsNewBest(false);
    setNewlyPracticedCount(0);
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

    if (currentQ.curriculumId) {
      const outcome = recordJpCurriculumOutcome({
        itemId: currentQ.curriculumId,
        correct: ok,
      });
      if (outcome.newlyPracticed) {
        setNewlyPracticedCount((c) => c + 1);
      }
    }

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

  const displayedOptions =
    currentQ && locale === "en" && currentQ.optionsEn ? currentQ.optionsEn : currentQ?.options;

  return createPortal(
    <div className="lr-quiz-backdrop" onClick={onClose}>
      <div
        className="lr-quiz-modal theme-game-sky"
        role="dialog"
        aria-modal="true"
        aria-label={lp.dialogAria}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lr-quiz-head">
          <div className="lr-quiz-head-start">
            <Ear size={18} className="lr-icon-ink" aria-hidden="true" />
            <div className="lr-quiz-title">{lp.title}</div>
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
                <Ear size={28} />
              </div>
              <h3>{lp.heroTitle}</h3>
              <p>{lp.heroDesc}</p>
            </div>

            <div className="gr-track-label">{lp.chooseTrack}</div>
            <div className="gr-track-capsule" role="radiogroup" aria-label={lp.chooseTrack}>
              {(
                [
                  ["mix", lp.trackMix],
                  ["jp", lp.trackJp],
                  ["en", lp.trackEn],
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
              <span>{lp.startBtn}</span>
            </button>
          </div>
        )}

        {phase === "PLAYING" && currentQ && (
          <div className="lr-quiz-body">
            <div className="gr-hud-strip tabular-nums">
              <span>
                {interpolate(lp.roundProgress, { current: roundIdx + 1, total: questions.length })}
              </span>
              <span
                className="gr-hud-hearts"
                aria-label={interpolate(mg.livesRemainingAria, { lives })}
              >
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
                {locale === "en" ? currentQ.badgeEn : currentQ.badge} ·{" "}
                {currentQ.track === "jp" ? lp.jpLabel : lp.enLabel}
              </div>
              <div className="gr-listen-controls">
                <button
                  type="button"
                  className="gr-listen-trigger"
                  onClick={() => speak(currentQ.speakText, currentQ.lang)}
                >
                  <Volume2 size={22} aria-hidden="true" />
                  <span>{lp.listenTrigger}</span>
                </button>
                <button
                  type="button"
                  className="gr-listen-slow"
                  onClick={() => speakSlow(currentQ.speakText, currentQ.lang)}
                >
                  <Gauge size={18} aria-hidden="true" />
                  <span>{lp.slowTrigger}</span>
                </button>
              </div>
              {pickedIdx !== null && (
                <div className="gr-listen-reveal">{currentQ.targetDisplay}</div>
              )}
            </div>

            <div className="lr-quiz-options">
              {(displayedOptions ?? currentQ.options).map((opt, idx) => {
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
                <div className="lr-quiz-explain">
                  {locale === "en" ? currentQ.meaningEn : currentQ.meaningAr}
                </div>
                <button type="button" className="lr-quiz-next" onClick={handleNext}>
                  {lives <= 0 || roundIdx + 1 >= questions.length
                    ? lp.showResultBtn
                    : lp.nextRoundBtn}
                </button>
              </div>
            )}
          </div>
        )}

        {phase === "ROUND_SUMMARY" && (
          <div className="lr-quiz-result">
            <div className="lr-result-hero">
              <Award size={44} className="lr-quiz-trophy" aria-hidden="true" />
              {isNewBest && <span className="lr-new-record">{mg.newRecord}</span>}
              <h3>{lives > 0 ? lp.winTitle : lp.outOfLivesTitle}</h3>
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
                <strong className="lr-stat-val lr-stat-val-accent">{score}</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">{mg.accuracyLabel}</span>
                <strong className="lr-stat-val">{accuracy}%</strong>
              </div>
              <div className="lr-stat-box">
                <span className="lr-stat-label">{mg.bestStreakLabel}</span>
                <strong className="lr-stat-val">{bestStreak}</strong>
              </div>
            </div>

            <div className="lr-result-actions">
              <button type="button" className="lr-quiz-restart" onClick={() => startSession(track)}>
                <RotateCcw size={16} aria-hidden="true" />
                <span>{mg.playAgain}</span>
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
