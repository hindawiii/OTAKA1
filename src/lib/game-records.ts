import { GAMES, type GameId } from "@/components/rooms/game-catalog";
import { isRoomLocked, type RoomId } from "@/components/rooms/room-catalog";
import { readLearningGameXp, recordLearningGameScore } from "./language-progress";
import { OTK_PROFILE_SYNC_EVENT } from "./profile-customization";

export const GLOBAL_BEST_KEY = "otaka:games:best";
const GAME_BEST_KEY_PREFIX = "otaka:games:best:";
const GAME_DAILY_RUNS_PREFIX = "otaka:games:daily:";

const LANGUAGE_GAME_IDS = new Set<GameId>(["g_jp", "g_en", "g_listen", "g_match"]);

export interface RecordedGameResult {
  gameBest: number;
  globalBest: number;
  isNewGameBest: boolean;
  isNewGlobalBest: boolean;
  xpEarned: number;
}

export function getGameLinkedRoomId(gameId: GameId): RoomId | null {
  if (gameId === "g_jp") return "jp";
  if (gameId === "g_en") return "en";
  return null;
}

export function isGameRoomPreview(gameId: GameId): boolean {
  const roomId = getGameLinkedRoomId(gameId);
  return roomId ? isRoomLocked(roomId) : false;
}

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function computeDiminishingXpMultiplier(
  dailyRunsBefore: number,
  isNewGameBest: boolean,
): number {
  const safeRuns = Number.isFinite(dailyRunsBefore) && dailyRunsBefore > 0 ? dailyRunsBefore : 0;
  const base = safeRuns < 3 ? 1 : safeRuns < 6 ? 0.5 : 0.25;
  return isNewGameBest ? base * 1.5 : base;
}

function readPositiveInt(key: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function readLegacyRoomBest(roomId: "jp" | "en"): number {
  const modes = ["kana_dash", "quote_builder", "vocab_duel"] as const;
  return modes.reduce(
    (max, mode) => Math.max(max, readPositiveInt(`ogd:lang:game:best:${roomId}:${mode}`)),
    0,
  );
}

export function readGameBest(gameId: GameId): number {
  const direct = readPositiveInt(`${GAME_BEST_KEY_PREFIX}${gameId}`);
  if (gameId === "g_jp") return Math.max(direct, readLegacyRoomBest("jp"));
  if (gameId === "g_en") return Math.max(direct, readLegacyRoomBest("en"));
  return direct;
}

export function readAllGameBests(): Record<GameId, number> {
  const result = {} as Record<GameId, number>;
  for (const game of GAMES) {
    result[game.id] = readGameBest(game.id);
  }
  return result;
}

export function readGlobalGameBest(): number {
  let maxBest = readPositiveInt(GLOBAL_BEST_KEY);
  for (const game of GAMES) {
    maxBest = Math.max(maxBest, readGameBest(game.id));
  }
  return maxBest;
}

function readDailyRuns(gameId: GameId, dateKey: string): number {
  return readPositiveInt(`${GAME_DAILY_RUNS_PREFIX}${dateKey}:${gameId}`);
}

export function recordGameResult(
  gameId: GameId,
  rawScore: number,
  options?: { grantLearningXp?: boolean },
): RecordedGameResult {
  const score = Number.isFinite(rawScore) ? Math.max(0, Math.round(rawScore)) : 0;
  const prevGameBest = readGameBest(gameId);
  const prevGlobalBest = readGlobalGameBest();

  if (typeof window === "undefined" || score <= 0) {
    return {
      gameBest: prevGameBest,
      globalBest: prevGlobalBest,
      isNewGameBest: false,
      isNewGlobalBest: false,
      xpEarned: 0,
    };
  }

  let isNewGameBest = false;
  let isNewGlobalBest = false;
  let gameBest = prevGameBest;
  let globalBest = prevGlobalBest;
  let xpEarned = 0;

  try {
    if (score > prevGameBest) {
      gameBest = score;
      isNewGameBest = true;
      window.localStorage.setItem(`${GAME_BEST_KEY_PREFIX}${gameId}`, String(score));
    }

    if (score > prevGlobalBest) {
      globalBest = score;
      isNewGlobalBest = true;
      window.localStorage.setItem(GLOBAL_BEST_KEY, String(score));
    }

    const shouldGrantXp = options?.grantLearningXp ?? LANGUAGE_GAME_IDS.has(gameId);
    if (shouldGrantXp) {
      const dateKey = getTodayDateKey();
      const runsBefore = readDailyRuns(gameId, dateKey);
      const multiplier = computeDiminishingXpMultiplier(runsBefore, isNewGameBest);
      const xpBefore = readLearningGameXp();
      const xpAfter = recordLearningGameScore(score, multiplier);
      xpEarned = Math.max(0, xpAfter - xpBefore);
      window.localStorage.setItem(
        `${GAME_DAILY_RUNS_PREFIX}${dateKey}:${gameId}`,
        String(runsBefore + 1),
      );
    } else if (isNewGameBest || isNewGlobalBest) {
      window.dispatchEvent(new CustomEvent(OTK_PROFILE_SYNC_EVENT));
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }

  return {
    gameBest,
    globalBest,
    isNewGameBest,
    isNewGlobalBest,
    xpEarned,
  };
}
