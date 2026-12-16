export type LearnRoomId = "jp" | "en" | "ar";

export type ProgressBucket = "script" | "secondaryScript" | "sentences" | "grammar";

export interface RoomProgressState {
  practicedIds: string[];
  updatedAt: number;
}

export interface QuizScores {
  kana_dash: number;
  quote_builder: number;
  vocab_duel: number;
}

export interface MasteryAxis {
  id: string;
  label: string;
  percent: number;
  detail: string;
}

export interface RoomMasterySummary {
  overallPercent: number;
  levelLabel: string;
  practicedTotal: number;
  axes: MasteryAxis[];
  quizBestTotal: number;
}

const PROGRESS_KEY_PREFIX = "otaka:learn:progress:";

function emptyState(): RoomProgressState {
  return { practicedIds: [], updatedAt: 0 };
}

export function loadRoomProgress(roomId: LearnRoomId): RoomProgressState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(`${PROGRESS_KEY_PREFIX}${roomId}`);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<RoomProgressState>;
    const practicedIds = Array.isArray(parsed.practicedIds)
      ? parsed.practicedIds.filter((x): x is string => typeof x === "string")
      : [];
    return {
      practicedIds: Array.from(new Set(practicedIds)),
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
    };
  } catch {
    return emptyState();
  }
}

export function saveRoomProgress(roomId: LearnRoomId, state: RoomProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${PROGRESS_KEY_PREFIX}${roomId}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function markItemPracticed(current: RoomProgressState, itemId: string): RoomProgressState {
  if (!itemId || current.practicedIds.includes(itemId)) return current;
  return {
    practicedIds: [...current.practicedIds, itemId],
    updatedAt: Date.now(),
  };
}

export function clearRoomProgress(roomId: LearnRoomId): RoomProgressState {
  const next = emptyState();
  saveRoomProgress(roomId, next);
  return next;
}

export function loadRoomQuizScores(roomId: LearnRoomId): QuizScores {
  if (typeof window === "undefined" || roomId === "ar") {
    return { kana_dash: 0, quote_builder: 0, vocab_duel: 0 };
  }
  const read = (mode: keyof QuizScores) => {
    try {
      const val = Number(
        window.localStorage.getItem(`ogd:lang:game:best:${roomId}:${mode}`) || "0",
      );
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  };
  return {
    kana_dash: read("kana_dash"),
    quote_builder: read("quote_builder"),
    vocab_duel: read("vocab_duel"),
  };
}

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function ratioPct(done: number, total: number): number {
  if (total <= 0) return 0;
  return clampPct((done / total) * 100);
}

function countMatched(practiced: Set<string>, ids: readonly string[]): number {
  let hits = 0;
  for (const id of ids) {
    if (practiced.has(id)) hits += 1;
  }
  return hits;
}

import type { Locale } from "./i18n/types";

export interface RoomCurriculumTotals {
  primaryScriptIds: string[];
  secondaryScriptIds: string[];
  sentenceIds: string[];
  grammarIds: string[];
}

const AXIS_LABELS: Record<
  Locale,
  Record<
    LearnRoomId,
    { primary: string; secondary: string; sentences: string; grammar: string; games: string }
  >
> = {
  ar: {
    jp: {
      primary: "الهيراغانا (N5)",
      secondary: "الكاتاكانا والأرقام",
      sentences: "الجمل والمحادثة",
      grammar: "القواعد والجسيمات",
      games: "تحديات الألعاب",
    },
    en: {
      primary: "الأبجدية الأساسية",
      secondary: "الصوتيات والأرقام",
      sentences: "المفردات والجمل",
      grammar: "الضمائر والأزمنة",
      games: "تحديات الألعاب",
    },
    ar: {
      primary: "الحروف وأشكالها",
      secondary: "الحركات والأرقام",
      sentences: "التعابير والحوار",
      grammar: "النحو والضمائر",
      games: "التطبيق والتكرار",
    },
  },
  en: {
    jp: {
      primary: "Hiragana (N5)",
      secondary: "Katakana & Numbers",
      sentences: "Phrases & Dialogue",
      grammar: "Grammar & Particles",
      games: "Arena Challenges",
    },
    en: {
      primary: "Core Alphabet",
      secondary: "Phonics & Numbers",
      sentences: "Vocab & Phrases",
      grammar: "Pronouns & Tenses",
      games: "Arena Challenges",
    },
    ar: {
      primary: "Letters & Forms",
      secondary: "Tashkeel & Numbers",
      sentences: "Phrases & Dialogue",
      grammar: "Grammar & Pronouns",
      games: "Self-Practice",
    },
  },
};

function levelTitleFromPercent(roomId: LearnRoomId, pct: number, locale: Locale = "ar"): string {
  if (locale === "en") {
    if (roomId === "jp") {
      if (pct >= 80) return "Ready for JLPT N5";
      if (pct >= 50) return "Pre-Intermediate · N5";
      if (pct >= 20) return "Active Beginner · N5";
      return "Track Starter · N5";
    }
    if (roomId === "en") {
      if (pct >= 80) return "Proficient CEFR A2";
      if (pct >= 50) return "CEFR A1-A2 Level";
      if (pct >= 20) return "Active Beginner · A1";
      return "Track Starter · A1";
    }
    if (pct >= 80) return "Arabic Fundamentals Mastered";
    if (pct >= 50) return "Strong Progress in Fusha";
    if (pct >= 20) return "Active Beginner";
    return "Foundation Starter";
  }

  if (roomId === "jp") {
    if (pct >= 80) return "مستعد لاختبار JLPT N5";
    if (pct >= 50) return "متوسط تمهيدي · N5";
    if (pct >= 20) return "مبتدئ نشط · N5";
    return "بداية المسار · N5";
  }
  if (roomId === "en") {
    if (pct >= 80) return "مستوى CEFR A2 متمكن";
    if (pct >= 50) return "مستوى CEFR A1-A2";
    if (pct >= 20) return "مبتدئ نشط · A1";
    return "بداية المسار · A1";
  }
  if (pct >= 80) return "متمكن في الأساسيات";
  if (pct >= 50) return "تقدّم جيد في الفصحى";
  if (pct >= 20) return "مبتدئ نشط";
  return "بداية التأسيس";
}

export function computeMasterySummary(
  roomId: LearnRoomId,
  progress: RoomProgressState,
  totals: RoomCurriculumTotals,
  quizScores: QuizScores,
  locale: Locale = "ar",
): RoomMasterySummary {
  const practiced = new Set(progress.practicedIds);
  const labels = AXIS_LABELS[locale][roomId];

  const primaryDone = countMatched(practiced, totals.primaryScriptIds);
  const secondaryDone = countMatched(practiced, totals.secondaryScriptIds);
  const sentencesDone = countMatched(practiced, totals.sentenceIds);
  const grammarDone = countMatched(practiced, totals.grammarIds);

  const primaryPct = ratioPct(primaryDone, totals.primaryScriptIds.length);
  const secondaryPct = ratioPct(secondaryDone, totals.secondaryScriptIds.length);
  const sentencesPct = ratioPct(sentencesDone, totals.sentenceIds.length);
  const grammarPct = ratioPct(grammarDone, totals.grammarIds.length);

  const quizBestTotal = quizScores.kana_dash + quizScores.quote_builder + quizScores.vocab_duel;
  // 450 combined points across the 3 interactive arena modes represents full mastery
  const gamesPct =
    roomId === "ar"
      ? clampPct((sentencesPct + grammarPct) / 2)
      : clampPct((quizBestTotal / 450) * 100);

  const gamesDetail =
    locale === "en"
      ? roomId === "ar"
        ? "Self-practice progress"
        : `${quizBestTotal} pts`
      : roomId === "ar"
        ? "تقدّم التطبيق الذاتي"
        : `${quizBestTotal} نقطة`;

  const axes: MasteryAxis[] = [
    {
      id: "primary",
      label: labels.primary,
      percent: primaryPct,
      detail: `${primaryDone} / ${totals.primaryScriptIds.length}`,
    },
    {
      id: "secondary",
      label: labels.secondary,
      percent: secondaryPct,
      detail: `${secondaryDone} / ${totals.secondaryScriptIds.length}`,
    },
    {
      id: "sentences",
      label: labels.sentences,
      percent: sentencesPct,
      detail: `${sentencesDone} / ${totals.sentenceIds.length}`,
    },
    {
      id: "grammar",
      label: labels.grammar,
      percent: grammarPct,
      detail: `${grammarDone} / ${totals.grammarIds.length}`,
    },
    {
      id: "games",
      label: labels.games,
      percent: gamesPct,
      detail: gamesDetail,
    },
  ];

  const overallPercent = clampPct(axes.reduce((sum, axis) => sum + axis.percent, 0) / axes.length);

  return {
    overallPercent,
    levelLabel: levelTitleFromPercent(roomId, overallPercent, locale),
    practicedTotal: primaryDone + secondaryDone + sentencesDone + grammarDone,
    axes,
    quizBestTotal,
  };
}

const LEARNING_GAME_XP_KEY = "otaka:learn:game:xp";

export function recordLearningGameScore(score: number): number {
  if (typeof window === "undefined" || !Number.isFinite(score) || score <= 0) return 0;
  try {
    const prev = Number(window.localStorage.getItem(LEARNING_GAME_XP_KEY) || "0");
    const safePrev = Number.isFinite(prev) && prev > 0 ? prev : 0;
    const gain = Math.max(10, Math.round(score / 4));
    const next = Math.min(2500, safePrev + gain);
    window.localStorage.setItem(LEARNING_GAME_XP_KEY, String(next));
    return next;
  } catch {
    return 0;
  }
}

export function computeProfileLearningStats(
  practicedCounts: number[],
  langQuizBestSum: number,
  miniGameXp: number,
): { practicedTotal: number; learningXp: number } {
  const practicedTotal = practicedCounts.reduce((acc, n) => acc + Math.max(0, n), 0);
  const learningXp =
    practicedTotal * 4 + Math.round(Math.max(0, langQuizBestSum) * 0.4) + Math.max(0, miniGameXp);
  return { practicedTotal, learningXp };
}

export function getProfileLearningStats(): { practicedTotal: number; learningXp: number } {
  if (typeof window === "undefined") {
    return { practicedTotal: 0, learningXp: 0 };
  }
  const jp = loadRoomProgress("jp").practicedIds.length;
  const en = loadRoomProgress("en").practicedIds.length;
  const ar = loadRoomProgress("ar").practicedIds.length;

  const jpQuiz = loadRoomQuizScores("jp");
  const enQuiz = loadRoomQuizScores("en");
  const langQuizBestSum =
    jpQuiz.kana_dash +
    jpQuiz.quote_builder +
    jpQuiz.vocab_duel +
    enQuiz.kana_dash +
    enQuiz.quote_builder +
    enQuiz.vocab_duel;

  let miniGameXp = 0;
  try {
    const raw = Number(window.localStorage.getItem(LEARNING_GAME_XP_KEY) || "0");
    miniGameXp = Number.isFinite(raw) && raw > 0 ? raw : 0;
  } catch {
    miniGameXp = 0;
  }

  return computeProfileLearningStats([jp, en, ar], langQuizBestSum, miniGameXp);
}
