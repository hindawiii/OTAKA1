import { expect, test } from "bun:test";
import { JP_STROKE_SPECS, evaluateDrawnStrokes, getStrokeDeck } from "./jp-strokes";

test("stroke decks include all 14 JLPT N5 kanji plus hiragana and katakana starters", () => {
  const kanji = getStrokeDeck("kanji");
  const hiragana = getStrokeDeck("hiragana");
  const katakana = getStrokeDeck("katakana");

  expect(kanji.length).toBe(14);
  expect(hiragana.length).toBeGreaterThanOrEqual(12);
  expect(katakana.length).toBeGreaterThanOrEqual(12);

  for (const spec of JP_STROKE_SPECS) {
    expect(spec.strokes.length).toBeGreaterThanOrEqual(1);
    for (const s of spec.strokes) {
      expect(s.d.startsWith("M ")).toBe(true);
      expect(s.points.length).toBeGreaterThanOrEqual(2);
      for (const [x, y] of s.points) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(100);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(100);
      }
    }
  }
});

test("evaluateDrawnStrokes returns empty, great, and retry ratings accurately", () => {
  const yama = getStrokeDeck("kanji").find((s) => s.ch === "山");
  expect(yama).toBeDefined();

  expect(evaluateDrawnStrokes([], yama).feedbackKind).toBe("empty");

  const accurateUserStrokes = yama.strokes.map((s) => s.points);
  const greatRes = evaluateDrawnStrokes(accurateUserStrokes, yama);
  expect(greatRes.strokeCountMatch).toBe(true);
  expect(greatRes.scorePct).toBeGreaterThanOrEqual(90);
  expect(greatRes.feedbackKind).toBe("great");

  const offTargetStrokes = [
    [
      [5, 5],
      [95, 5],
    ],
  ];
  const retryRes = evaluateDrawnStrokes(offTargetStrokes, yama);
  expect(retryRes.scorePct).toBeLessThan(50);
  expect(retryRes.feedbackKind).toBe("retry");
});
