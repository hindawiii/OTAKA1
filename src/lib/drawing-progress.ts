export type DrawingSessionMode = "single" | "class";

export interface DrawingSessionEntry {
  id: string;
  dateKey: string;
  durationSec: number;
  mode: DrawingSessionMode;
  promptId?: string;
}

export interface DrawingProgressState {
  completedLessonIds: string[];
  sessions: DrawingSessionEntry[];
  dailySeconds: Record<string, number>;
  updatedAt: number;
}

export interface DrawingStreakSummary {
  current: number;
  best: number;
}

export interface DrawingPhaseStats {
  done: number;
  total: number;
  pct: number;
  stars: 0 | 1 | 2 | 3;
}

export interface DrawingOverallSummary {
  done: number;
  total: number;
  pct: number;
  totalSeconds: number;
  totalMinutes: number;
  sessionsCount: number;
  currentStreak: number;
  bestStreak: number;
}

export interface DrawingDayActivity {
  dateKey: string;
  seconds: number;
  level: 0 | 1 | 2 | 3;
}

const STORAGE_KEY = "otaka:drawing:progress:v1";
const MAX_STORED_SESSIONS = 90;

export function emptyDrawingProgress(): DrawingProgressState {
  return {
    completedLessonIds: [],
    sessions: [],
    dailySeconds: {},
    updatedAt: 0,
  };
}

export function toLocalDateKey(ts = Date.now()): string {
  const d = new Date(ts);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKeyToUtcDay(dateKey: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return Math.floor(Date.UTC(year, month, day) / 86_400_000);
}

export function loadDrawingProgress(): DrawingProgressState {
  if (typeof window === "undefined") return emptyDrawingProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyDrawingProgress();
    const parsed = JSON.parse(raw) as Partial<DrawingProgressState>;
    const completedLessonIds = Array.isArray(parsed.completedLessonIds)
      ? Array.from(
          new Set(parsed.completedLessonIds.filter((id): id is string => typeof id === "string")),
        )
      : [];
    const sessions = Array.isArray(parsed.sessions)
      ? parsed.sessions
          .filter(
            (s): s is DrawingSessionEntry =>
              Boolean(s) &&
              typeof s === "object" &&
              typeof s.id === "string" &&
              typeof s.dateKey === "string" &&
              typeof s.durationSec === "number" &&
              Number.isFinite(s.durationSec) &&
              s.durationSec > 0 &&
              (s.mode === "single" || s.mode === "class"),
          )
          .slice(-MAX_STORED_SESSIONS)
      : [];
    const dailySeconds: Record<string, number> = {};
    if (parsed.dailySeconds && typeof parsed.dailySeconds === "object") {
      for (const [k, v] of Object.entries(parsed.dailySeconds)) {
        if (
          typeof v === "number" &&
          Number.isFinite(v) &&
          v > 0 &&
          parseDateKeyToUtcDay(k) !== null
        ) {
          dailySeconds[k] = Math.round(v);
        }
      }
    }
    return {
      completedLessonIds,
      sessions,
      dailySeconds,
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
    };
  } catch {
    return emptyDrawingProgress();
  }
}

export function saveDrawingProgress(state: DrawingProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function toggleDrawingLesson(
  current: DrawingProgressState,
  lessonId: string,
  nowTs = Date.now(),
): DrawingProgressState {
  if (!lessonId) return current;
  const exists = current.completedLessonIds.includes(lessonId);
  return {
    ...current,
    completedLessonIds: exists
      ? current.completedLessonIds.filter((id) => id !== lessonId)
      : [...current.completedLessonIds, lessonId],
    updatedAt: nowTs,
  };
}

export function logDrawingSession(
  current: DrawingProgressState,
  durationSec: number,
  mode: DrawingSessionMode,
  options?: { promptId?: string; nowTs?: number },
): DrawingProgressState {
  const safeSec = Math.round(durationSec);
  if (!Number.isFinite(safeSec) || safeSec <= 0) return current;
  const nowTs = options?.nowTs ?? Date.now();
  const dateKey = toLocalDateKey(nowTs);
  const entry: DrawingSessionEntry = {
    id: `ds-${nowTs}-${current.sessions.length}`,
    dateKey,
    durationSec: safeSec,
    mode,
    ...(options?.promptId ? { promptId: options.promptId } : {}),
  };
  return {
    ...current,
    sessions: [...current.sessions, entry].slice(-MAX_STORED_SESSIONS),
    dailySeconds: {
      ...current.dailySeconds,
      [dateKey]: (current.dailySeconds[dateKey] ?? 0) + safeSec,
    },
    updatedAt: nowTs,
  };
}

export function computeDrawingStreak(
  state: DrawingProgressState,
  nowTs = Date.now(),
): DrawingStreakSummary {
  const activeDayNumbers = Array.from(
    new Set(
      Object.entries(state.dailySeconds)
        .filter(([, sec]) => sec > 0)
        .map(([key]) => parseDateKeyToUtcDay(key))
        .filter((day): day is number => day !== null),
    ),
  ).sort((a, b) => a - b);

  if (activeDayNumbers.length === 0) return { current: 0, best: 0 };

  let best = 1;
  let run = 1;
  for (let i = 1; i < activeDayNumbers.length; i++) {
    if (activeDayNumbers[i] === activeDayNumbers[i - 1] + 1) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 1;
    }
  }

  const todayDay = parseDateKeyToUtcDay(toLocalDateKey(nowTs));
  if (todayDay === null) return { current: 0, best };

  const activeSet = new Set(activeDayNumbers);
  // Allow streak to continue if user drew today or yesterday
  let cursor = activeSet.has(todayDay) ? todayDay : activeSet.has(todayDay - 1) ? todayDay - 1 : -1;
  if (cursor < 0) return { current: 0, best };

  let current = 0;
  while (activeSet.has(cursor)) {
    current += 1;
    cursor -= 1;
  }

  return { current, best };
}

export function computeDrawingPhaseStats(
  state: DrawingProgressState,
  lessonIds: readonly string[],
): DrawingPhaseStats {
  const total = lessonIds.length;
  if (total === 0) return { done: 0, total: 0, pct: 0, stars: 0 };
  const completedSet = new Set(state.completedLessonIds);
  const done = lessonIds.reduce((count, id) => (completedSet.has(id) ? count + 1 : count), 0);
  const pct = Math.round((done / total) * 100);
  const stars: 0 | 1 | 2 | 3 = pct >= 100 ? 3 : pct >= 50 ? 2 : done > 0 ? 1 : 0;
  return { done, total, pct, stars };
}

export function computeOverallDrawingProgress(
  state: DrawingProgressState,
  allLessonIds: readonly string[],
  nowTs = Date.now(),
): DrawingOverallSummary {
  const phaseStats = computeDrawingPhaseStats(state, allLessonIds);
  const totalSeconds = Object.values(state.dailySeconds).reduce((sum, sec) => sum + sec, 0);
  const streak = computeDrawingStreak(state, nowTs);
  return {
    done: phaseStats.done,
    total: phaseStats.total,
    pct: phaseStats.pct,
    totalSeconds,
    totalMinutes: Math.floor(totalSeconds / 60),
    sessionsCount: state.sessions.length,
    currentStreak: streak.current,
    bestStreak: streak.best,
  };
}

export function getLastDaysActivity(
  state: DrawingProgressState,
  days = 7,
  nowTs = Date.now(),
): DrawingDayActivity[] {
  const safeDays = Math.max(1, Math.min(31, Math.round(days)));
  const baseDate = new Date(nowTs);
  baseDate.setHours(12, 0, 0, 0);

  const items: DrawingDayActivity[] = [];
  for (let offset = safeDays - 1; offset >= 0; offset--) {
    const d = new Date(baseDate.getTime() - offset * 86_400_000);
    const dateKey = toLocalDateKey(d.getTime());
    const seconds = state.dailySeconds[dateKey] ?? 0;
    const level: 0 | 1 | 2 | 3 = seconds <= 0 ? 0 : seconds < 180 ? 1 : seconds < 600 ? 2 : 3;
    items.push({ dateKey, seconds, level });
  }
  return items;
}
