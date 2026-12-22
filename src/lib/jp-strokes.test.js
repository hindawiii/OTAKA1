import { expect, test } from "bun:test";
import { JP_LEARNING_UNITS, getUnitsForDomain } from "@/components/rooms/jp-units";
import { JP_STROKE_SPECS, evaluateDrawnStrokes, getStrokeDeck } from "./jp-strokes";

test("stroke decks include all 50 JLPT N5 kanji across 4 units plus hiragana and katakana starters", () => {
  const kanji = getStrokeDeck("kanji");
  const hiragana = getStrokeDeck("hiragana");
  const katakana = getStrokeDeck("katakana");

  expect(kanji.length).toBe(50);
  expect(hiragana.length).toBeGreaterThanOrEqual(12);
  expect(katakana.length).toBeGreaterThanOrEqual(12);

  const kanjiUnits = getUnitsForDomain(JP_LEARNING_UNITS, "kanji");
  expect(kanjiUnits.length).toBe(4);
  const kanjiUnitItems = kanjiUnits.flatMap((u) => u.items);
  expect(kanjiUnitItems.length).toBe(50);

  const strokeById = new Map(kanji.map((spec) => [spec.id, spec]));
  for (const item of kanjiUnitItems) {
    const matched = strokeById.get(item.id);
    expect(matched).toBeDefined();
    expect(matched?.ch).toBe(item.jp);
  }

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
  const kanjiDeck = getStrokeDeck("kanji");
  const yama = kanjiDeck.find((s) => s.ch === "山");
  expect(yama).toBeDefined();

  expect(evaluateDrawnStrokes([], yama).feedbackKind).toBe("empty");

  const accurateUserStrokes = yama.strokes.map((s) => s.points);
  const greatRes = evaluateDrawnStrokes(accurateUserStrokes, yama);
  expect(greatRes.strokeCountMatch).toBe(true);
  expect(greatRes.scorePct).toBeGreaterThanOrEqual(90);
  expect(greatRes.feedbackKind).toBe("great");

  // Also verify KanjiVG multi-stroke glyph evaluation (e.g. 曜 = 18 strokes)
  const you = kanjiDeck.find((s) => s.ch === "曜");
  expect(you).toBeDefined();
  expect(you.strokes.length).toBe(18);
  const youRes = evaluateDrawnStrokes(
    you.strokes.map((s) => s.points),
    you,
  );
  expect(youRes.strokeCountMatch).toBe(true);
  expect(youRes.scorePct).toBeGreaterThanOrEqual(90);
  expect(youRes.feedbackKind).toBe("great");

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
