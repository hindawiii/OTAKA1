import { JP_LEARNING_UNITS, type JpVocabEntry } from "@/components/rooms/jp-units";
import type { Locale } from "@/lib/i18n/types";
import { recordJpCurriculumOutcome } from "./jp-game-deck";
import { OTK_PROFILE_SYNC_EVENT } from "./profile-customization";

export const JP_SRS_STORAGE_KEY = "otaka:learn:srs:jp";

const DAY_MS = 24 * 60 * 60 * 1000;
const TEN_MINUTES_MS = 10 * 60 * 1000;

export type SrsRating = "again" | "hard" | "good" | "easy";

export interface SrsCardState {
  itemId: string;
  reps: number;
  intervalDays: number;
  ease: number;
  dueAt: number;
  lastReviewedAt: number;
  lapses: number;
}

export type SrsMap = Record<string, SrsCardState>;

export interface SrsReviewCard {
  itemId: string;
  unitId: string;
  unitTitleAr: string;
  unitTitleEn: string;
  unitJpLabel: string;
  entry: JpVocabEntry;
  source: "due" | "mistake" | "practiced" | "starter";
  state?: SrsCardState;
}

export interface JpSrsStats {
  dueNow: number;
  scheduledCount: number;
  masteredCount: number;
  isStarterDeck: boolean;
}

function clampEase(ease: number): number {
  if (!Number.isFinite(ease)) return 2.5;
  return Math.max(1.3, Math.min(3.0, Math.round(ease * 100) / 100));
}

export function loadJpSrsMap(): SrsMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(JP_SRS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean: SrsMap = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (
        val &&
        typeof val === "object" &&
        typeof (val as SrsCardState).itemId === "string" &&
        typeof (val as SrsCardState).dueAt === "number"
      ) {
        clean[key] = val as SrsCardState;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveJpSrsMap(map: SrsMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(JP_SRS_STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(OTK_PROFILE_SYNC_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function computeNextSrsState(
  prev: SrsCardState | undefined,
  itemId: string,
  rating: SrsRating,
  nowMs: number = Date.now(),
): SrsCardState {
  const baseEase = prev ? clampEase(prev.ease) : 2.5;
  const prevReps = prev?.reps ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;
  const prevLapses = prev?.lapses ?? 0;

  if (rating === "again") {
    return {
      itemId,
      reps: 0,
      intervalDays: 0,
      ease: clampEase(baseEase - 0.2),
      dueAt: nowMs + TEN_MINUTES_MS,
      lastReviewedAt: nowMs,
      lapses: prevLapses + 1,
    };
  }

  if (rating === "hard") {
    const intervalDays =
      prevReps === 0 ? 0.5 : Math.max(1, Math.round(Math.max(1, prevInterval) * 1.2));
    return {
      itemId,
      reps: prevReps + 1,
      intervalDays,
      ease: clampEase(baseEase - 0.15),
      dueAt: nowMs + Math.round(intervalDays * DAY_MS),
      lastReviewedAt: nowMs,
      lapses: prevLapses,
    };
  }

  if (rating === "good") {
    const intervalDays =
      prevReps === 0 ? 1 : prevReps === 1 ? 3 : Math.max(2, Math.round(prevInterval * baseEase));
    return {
      itemId,
      reps: prevReps + 1,
      intervalDays,
      ease: baseEase,
      dueAt: nowMs + Math.round(intervalDays * DAY_MS),
      lastReviewedAt: nowMs,
      lapses: prevLapses,
    };
  }

  // "easy"
  const intervalDays =
    prevReps === 0 ? 4 : Math.max(4, Math.round(Math.max(1, prevInterval) * baseEase * 1.3));
  return {
    itemId,
    reps: prevReps + 1,
    intervalDays,
    ease: clampEase(baseEase + 0.15),
    dueAt: nowMs + Math.round(intervalDays * DAY_MS),
    lastReviewedAt: nowMs,
    lapses: prevLapses,
  };
}

export function previewRatingIntervalLabel(
  prev: SrsCardState | undefined,
  itemId: string,
  rating: SrsRating,
  locale: Locale,
  nowMs: number = 0,
): string {
  const next = computeNextSrsState(prev, itemId, rating, nowMs);
  if (next.intervalDays === 0) {
    return locale === "en" ? "10m" : "10 د";
  }
  if (next.intervalDays < 1) {
    const hours = Math.max(1, Math.round(next.intervalDays * 24));
    return locale === "en" ? `${hours}h` : `${hours} س`;
  }
  return locale === "en" ? `${next.intervalDays}d` : `${next.intervalDays} ي`;
}

function listAllSrsEntries(): SrsReviewCard[] {
  const out: SrsReviewCard[] = [];
  for (const unit of JP_LEARNING_UNITS) {
    for (const entry of unit.items) {
      out.push({
        itemId: entry.id,
        unitId: unit.id,
        unitTitleAr: unit.titleAr,
        unitTitleEn: unit.titleEn,
        unitJpLabel: unit.jpLabel,
        entry,
        source: "practiced",
      });
    }
  }
  return out;
}

export function buildJpSrsQueue(params: {
  practicedIds: ReadonlySet<string>;
  mistakeIds: ReadonlySet<string>;
  srsMap: SrsMap;
  nowMs?: number;
  maxCards?: number;
}): SrsReviewCard[] {
  const { practicedIds, mistakeIds, srsMap, nowMs = Date.now(), maxCards = 15 } = params;
  const allEntries = listAllSrsEntries();
  const byId = new Map<string, SrsReviewCard>(allEntries.map((c) => [c.itemId, c]));

  const queue: SrsReviewCard[] = [];
  const added = new Set<string>();

  // 1. Overdue or due scheduled cards (oldest dueAt first)
  const dueScheduled = Object.values(srsMap)
    .filter((state) => state.dueAt <= nowMs && byId.has(state.itemId))
    .sort((a, b) => a.dueAt - b.dueAt);

  for (const state of dueScheduled) {
    if (queue.length >= maxCards) break;
    const base = byId.get(state.itemId);
    if (!base) continue;
    added.add(state.itemId);
    queue.push({ ...base, source: "due", state });
  }

  // 2. Active mistake items not yet queued
  for (const mistakeId of mistakeIds) {
    if (queue.length >= maxCards) break;
    if (added.has(mistakeId)) continue;
    const base = byId.get(mistakeId);
    if (!base) continue;
    added.add(mistakeId);
    queue.push({ ...base, source: "mistake", state: srsMap[mistakeId] });
  }

  // 3. Practiced curriculum items not yet scheduled in SRS
  for (const item of allEntries) {
    if (queue.length >= maxCards) break;
    if (added.has(item.itemId) || srsMap[item.itemId]) continue;
    if (!practicedIds.has(item.itemId)) continue;
    added.add(item.itemId);
    queue.push({ ...item, source: "practiced" });
  }

  // 4. Starter seed for brand-new learners (if zero scheduled/due/practiced cards exist yet)
  if (queue.length === 0 && Object.keys(srsMap).length === 0) {
    const starterUnits = new Set(["greetings", "kanji_radicals"]);
    const starterPool = allEntries
      .filter((c) => starterUnits.has(c.unitId))
      .slice(0, Math.min(8, maxCards));
    for (const item of starterPool) {
      queue.push({ ...item, source: "starter" });
    }
  }

  return queue;
}

export function getJpSrsStats(params: {
  practicedIds: ReadonlySet<string>;
  mistakeIds: ReadonlySet<string>;
  srsMap: SrsMap;
  nowMs?: number;
}): JpSrsStats {
  const { practicedIds, mistakeIds, srsMap, nowMs = Date.now() } = params;
  const scheduled = Object.values(srsMap);
  const dueQueue = buildJpSrsQueue({
    practicedIds,
    mistakeIds,
    srsMap,
    nowMs,
    maxCards: 50,
  });

  const masteredCount = scheduled.filter((s) => s.reps >= 2 && s.intervalDays >= 3).length;
  const isStarterDeck = dueQueue.length > 0 && dueQueue.every((c) => c.source === "starter");

  return {
    dueNow: dueQueue.length,
    scheduledCount: scheduled.length,
    masteredCount,
    isStarterDeck,
  };
}

export function applyJpSrsReview(
  itemId: string,
  rating: SrsRating,
  nowMs: number = Date.now(),
): { nextMap: SrsMap; nextState: SrsCardState } {
  const map = loadJpSrsMap();
  const nextState = computeNextSrsState(map[itemId], itemId, rating, nowMs);
  const nextMap: SrsMap = {
    ...map,
    [itemId]: nextState,
  };
  saveJpSrsMap(nextMap);
  recordJpCurriculumOutcome({ itemId, correct: rating !== "again" });
  return { nextMap, nextState };
}
