import { expect, test } from "bun:test";
import {
  computeMasterySummary,
  computeProfileLearningStats,
  markItemPracticed,
} from "./language-progress";

test("tracks practiced items uniquely without duplicates", () => {
  const initial = { practicedIds: ["jp:h:a"], updatedAt: 1 };
  const same = markItemPracticed(initial, "jp:h:a");
  expect(same.practicedIds).toEqual(["jp:h:a"]);

  const added = markItemPracticed(same, "jp:h:i");
  expect(added.practicedIds).toEqual(["jp:h:a", "jp:h:i"]);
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
