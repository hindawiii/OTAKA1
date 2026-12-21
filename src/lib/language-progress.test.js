import { expect, test } from "bun:test";
import {
  computeMasterySummary,
  computeProfileLearningStats,
  computeUnitStars,
  markItemPracticed,
  toggleItemPracticed,
} from "./language-progress";
import {
  HIRAGANA_DAKUTEN_25,
  HIRAGANA_YOON_33,
  JP_LEARNING_UNITS,
  KATAKANA_DAKUTEN_25,
  KATAKANA_YOON_33,
  buildJapaneseWritingTiles,
  getJpUnitById,
} from "../components/rooms/jp-units";

test("tracks practiced items uniquely without duplicates", () => {
  const initial = { practicedIds: ["jp:h:a"], updatedAt: 1 };
  const same = markItemPracticed(initial, "jp:h:a");
  expect(same.practicedIds).toEqual(["jp:h:a"]);

  const added = markItemPracticed(same, "jp:h:i");
  expect(added.practicedIds).toEqual(["jp:h:a", "jp:h:i"]);
});

test("toggles known items cleanly and computes unit mastery stars", () => {
  const added = toggleItemPracticed({ practicedIds: [], updatedAt: 0 }, "jp:u:tm:1");
  expect(added.practicedIds).toEqual(["jp:u:tm:1"]);

  const removed = toggleItemPracticed(added, "jp:u:tm:1");
  expect(removed.practicedIds).toEqual([]);

  expect(computeUnitStars(0, 12)).toBe(0);
  expect(computeUnitStars(2, 12)).toBe(1);
  expect(computeUnitStars(6, 12)).toBe(2);
  expect(computeUnitStars(11, 12)).toBe(3);
});

test("keeps symmetric kana compounds including ぢ/づ and verified Time readings", () => {
  expect(HIRAGANA_DAKUTEN_25.length).toBe(25);
  expect(KATAKANA_DAKUTEN_25.length).toBe(25);
  expect(HIRAGANA_YOON_33.length).toBe(33);
  expect(KATAKANA_YOON_33.length).toBe(33);

  expect(HIRAGANA_DAKUTEN_25.some(([ch]) => ch === "ぢ")).toBe(true);
  expect(HIRAGANA_DAKUTEN_25.some(([ch]) => ch === "づ")).toBe(true);
  expect(KATAKANA_DAKUTEN_25.some(([ch]) => ch === "ヂ")).toBe(true);
  expect(KATAKANA_DAKUTEN_25.some(([ch]) => ch === "ヅ")).toBe(true);

  const timeUnit = getJpUnitById("time");
  expect(timeUnit).toBeDefined();
  const hour = timeUnit?.items.find((x) => x.jp === "時");
  const minute = timeUnit?.items.find((x) => x.jp === "分");
  expect(hour?.furigana).toBe("じ");
  expect(hour?.romaji).toBe("ji");
  expect(minute?.furigana).toBe("ふん");
  expect(minute?.romaji).toBe("fun / pun");

  const ids = JP_LEARNING_UNITS.flatMap((u) => u.items.map((item) => item.id));
  expect(new Set(ids).size).toBe(ids.length);

  expect(getJpUnitById("verbs_n5")?.items.length).toBeGreaterThanOrEqual(12);
  expect(getJpUnitById("adjectives_n5")?.items.length).toBeGreaterThanOrEqual(12);
  expect(getJpUnitById("places_n5")?.items.length).toBeGreaterThanOrEqual(12);
  expect(getJpUnitById("kanji_radicals")?.items.length).toBeGreaterThanOrEqual(14);
});

test("builds pure Japanese writing tiles with zero Hangul or Latin leaks", () => {
  const numbersUnit = getJpUnitById("numbers");
  expect(numbersUnit).toBeDefined();
  const twenty = numbersUnit?.items.find((x) => x.displayValue === "20");
  expect(twenty).toBeDefined();

  const tiles = buildJapaneseWritingTiles(twenty, numbersUnit.items, 6);
  expect(tiles).toContain("二");
  expect(tiles).toContain("十");
  for (const tile of tiles) {
    expect(/^[\u3040-\u30ff\u4e00-\u9faf]+$/.test(tile)).toBe(true);
  }
});

test("computes mastery axes and overall level from real practiced items and quiz scores", () => {
  const summary = computeMasterySummary(
    "jp",
    { practicedIds: ["p1", "p2", "s1", "g1"], updatedAt: 100 },
    {
      primaryScriptIds: ["p1", "p2", "p3", "p4"],
      secondaryScriptIds: ["sec1", "sec2"],
      sentenceIds: ["s1", "s2"],
      grammarIds: ["g1", "g2"],
    },
    { kana_dash: 150, quote_builder: 150, vocab_duel: 150 },
  );

  expect(summary.axes[0].percent).toBe(50);
  expect(summary.axes[1].percent).toBe(0);
  expect(summary.axes[2].percent).toBe(50);
  expect(summary.axes[3].percent).toBe(50);
  expect(summary.axes[4].percent).toBe(100);
  expect(summary.overallPercent).toBe(50);
  expect(summary.practicedTotal).toBe(4);
  expect(summary.quizBestTotal).toBe(450);
});

test("computes total profile learning XP from practiced items and language mini-game scores", () => {
  const stats = computeProfileLearningStats([10, 5, 5], 200, 60);
  expect(stats.practicedTotal).toBe(20);
  expect(stats.learningXp).toBe(20 * 4 + 80 + 60);
});
