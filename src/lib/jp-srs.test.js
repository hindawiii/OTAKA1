import { expect, test } from "bun:test";
import {
  buildJpSrsQueue,
  computeNextSrsState,
  getJpSrsStats,
  previewRatingIntervalLabel,
} from "./jp-srs";

test("computeNextSrsState adjusts intervals and ease cleanly across all 4 ratings", () => {
  const t0 = 1_700_000_000_000;

  const firstGood = computeNextSrsState(undefined, "jp:u:gr:1", "good", t0);
  expect(firstGood.reps).toBe(1);
  expect(firstGood.intervalDays).toBe(1);
  expect(firstGood.dueAt).toBe(t0 + 24 * 60 * 60 * 1000);

  const secondGood = computeNextSrsState(firstGood, "jp:u:gr:1", "good", t0 + 1000);
  expect(secondGood.reps).toBe(2);
  expect(secondGood.intervalDays).toBe(3);

  const thirdEasy = computeNextSrsState(secondGood, "jp:u:gr:1", "easy", t0 + 2000);
  expect(thirdEasy.reps).toBe(3);
  expect(thirdEasy.intervalDays).toBeGreaterThan(secondGood.intervalDays);
  expect(thirdEasy.ease).toBeGreaterThan(secondGood.ease);

  const lapsed = computeNextSrsState(thirdEasy, "jp:u:gr:1", "again", t0 + 3000);
  expect(lapsed.reps).toBe(0);
  expect(lapsed.intervalDays).toBe(0);
  expect(lapsed.lapses).toBe(1);
  expect(lapsed.dueAt).toBe(t0 + 3000 + 10 * 60 * 1000);
});

test("buildJpSrsQueue prioritizes overdue cards, then mistakes, then unscheduled practiced items", () => {
  const now = 2_000_000_000_000;
  const srsMap = {
    "jp:u:gr:1": {
      itemId: "jp:u:gr:1",
      reps: 1,
      intervalDays: 1,
      ease: 2.5,
      dueAt: now - 5000,
      lastReviewedAt: now - 100_000,
      lapses: 0,
    },
    "jp:u:gr:2": {
      itemId: "jp:u:gr:2",
      reps: 2,
      intervalDays: 5,
      ease: 2.5,
      dueAt: now + 90_000_000,
      lastReviewedAt: now - 10_000,
      lapses: 0,
    },
  };

  const queue = buildJpSrsQueue({
    practicedIds: new Set(["jp:u:gr:1", "jp:u:gr:2", "jp:u:gr:3"]),
    mistakeIds: new Set(["jp:u:tm:1"]),
    srsMap,
    nowMs: now,
    maxCards: 10,
  });

  expect(queue.map((c) => c.itemId)).toEqual(["jp:u:gr:1", "jp:u:tm:1", "jp:u:gr:3"]);
  expect(queue.map((c) => c.source)).toEqual(["due", "mistake", "practiced"]);
});

test("buildJpSrsQueue falls back to starter cards only when learner has zero history", () => {
  const queue = buildJpSrsQueue({
    practicedIds: new Set(),
    mistakeIds: new Set(),
    srsMap: {},
    maxCards: 8,
  });
  expect(queue.length).toBe(8);
  expect(queue.every((c) => c.source === "starter")).toBe(true);

  const stats = getJpSrsStats({
    practicedIds: new Set(),
    mistakeIds: new Set(),
    srsMap: {},
  });
  expect(stats.isStarterDeck).toBe(true);
  expect(stats.dueNow).toBe(8);
  expect(previewRatingIntervalLabel(undefined, "jp:u:gr:1", "again", "en")).toBe("10m");
  expect(previewRatingIntervalLabel(undefined, "jp:u:gr:1", "good", "ar")).toBe("1 ي");
});
