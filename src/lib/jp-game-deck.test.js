import { expect, test } from "bun:test";
import {
  buildDynamicJpAudioPairs,
  buildDynamicJpDashDeck,
  buildDynamicJpListenPool,
  prioritizeCurriculumEntries,
} from "./jp-game-deck";
import { JP_LEARNING_UNITS } from "../components/rooms/jp-units";

test("prioritizes mistakes first, then unpracticed items, then practiced items", () => {
  const entries = [
    { id: "practiced-1" },
    { id: "unpracticed-1" },
    { id: "mistake-1" },
    { id: "unpracticed-2" },
    { id: "practiced-2" },
    { id: "mistake-2" },
  ];
  const practiced = new Set(["practiced-1", "practiced-2"]);
  const mistakes = new Set(["mistake-1", "mistake-2"]);

  const ordered = prioritizeCurriculumEntries(entries, practiced, mistakes, () => 0.42);
  expect(new Set(ordered.slice(0, 2).map((x) => x.id))).toEqual(
    new Set(["mistake-1", "mistake-2"]),
  );
  expect(new Set(ordered.slice(2, 4).map((x) => x.id))).toEqual(
    new Set(["unpracticed-1", "unpracticed-2"]),
  );
  expect(new Set(ordered.slice(4, 6).map((x) => x.id))).toEqual(
    new Set(["practiced-1", "practiced-2"]),
  );
});

test("builds 32 dynamic curriculum-linked Dash questions with unique options and mistakes prioritized", () => {
  const validIds = new Set(JP_LEARNING_UNITS.flatMap((u) => u.items.map((x) => x.id)));
  const practiced = new Set(["jp:h:0", "jp:u:gr:1"]);
  const mistakes = new Set(["jp:u:col:1", "jp:h:11"]);

  const deck = buildDynamicJpDashDeck(practiced, mistakes, 32, () => 0.25);
  expect(deck.length).toBe(32);

  // Mistake items surface at the start of the deck
  const firstTwoCurriculumIds = new Set(deck.slice(0, 2).map((q) => q.curriculumId));
  expect(firstTwoCurriculumIds).toEqual(new Set(["jp:u:col:1", "jp:h:11"]));

  for (const q of deck) {
    expect(q.curriculumId).toBeDefined();
    if (q.curriculumId?.startsWith("jp:u:")) {
      expect(validIds.has(q.curriculumId)).toBe(true);
    }
    expect(q.options.length).toBe(4);
    expect(new Set(q.options).size).toBe(4);
    if (q.optionsEn) {
      expect(q.optionsEn.length).toBe(4);
      expect(new Set(q.optionsEn).size).toBe(4);
    }
    expect(q.correctIdx).toBeGreaterThanOrEqual(0);
    expect(q.correctIdx).toBeLessThan(4);
  }
});

test("builds full 8 curriculum-backed Listen & Pick questions without ambiguous homophone distractors", () => {
  const practiced = new Set(["jp:h:0"]);
  const mistakes = new Set(["jp:u:tm:4", "jp:h:16"]);

  const pool = buildDynamicJpListenPool(practiced, mistakes, 8, () => 0.37);
  expect(pool.length).toBe(8);

  const ids = pool.map((q) => q.curriculumId);
  expect(ids).toContain("jp:u:tm:4");
  expect(ids).toContain("jp:h:16");

  for (const q of pool) {
    expect(q.lang).toBe("ja-JP");
    expect(q.options.length).toBe(4);
    expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
    expect(q.correctIdx).toBeGreaterThanOrEqual(0);
    expect(q.correctIdx).toBeLessThan(4);
  }
});

test("builds 6 distinct curriculum pairs for Audio Memory Match prioritizing weak and unpracticed entries", () => {
  const practiced = new Set(["jp:u:col:1", "jp:u:col:2"]);
  const mistakes = new Set(["jp:u:an:2"]);

  const pairs = buildDynamicJpAudioPairs(practiced, mistakes, 6, () => 0.5);
  expect(pairs.length).toBe(6);
  expect(pairs.some((p) => p.curriculumId === "jp:u:an:2")).toBe(true);

  const natives = new Set(pairs.map((p) => p.native));
  const arMeanings = new Set(pairs.map((p) => p.meaning));
  const enMeanings = new Set(pairs.map((p) => p.meaningEn.toLowerCase()));
  expect(natives.size).toBe(6);
  expect(arMeanings.size).toBe(6);
  expect(enMeanings.size).toBe(6);
});
