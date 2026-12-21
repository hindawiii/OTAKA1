import { expect, test } from "bun:test";
import { EN_DUELS, EN_QUOTES, JP_DUELS, JP_QUOTES, pickSessionSlice } from "./quiz-bank";

test("expanded Quote Builder pools contain 12 unique bilingual sentence rounds each", () => {
  expect(JP_QUOTES.length).toBeGreaterThanOrEqual(12);
  expect(EN_QUOTES.length).toBeGreaterThanOrEqual(12);

  const jpIds = new Set(JP_QUOTES.map((q) => q.id));
  const enIds = new Set(EN_QUOTES.map((q) => q.id));
  expect(jpIds.size).toBe(JP_QUOTES.length);
  expect(enIds.size).toBe(EN_QUOTES.length);

  for (const round of [...JP_QUOTES, ...EN_QUOTES]) {
    expect(round.tokens.length).toBeGreaterThanOrEqual(3);
    expect(round.meaningAr.trim().length).toBeGreaterThan(0);
    expect(round.meaningEn.trim().length).toBeGreaterThan(0);
    expect(round.tipAr.trim().length).toBeGreaterThan(0);
    expect(round.tipEn.trim().length).toBeGreaterThan(0);
  }
});

test("expanded Vocab Duel pools contain 14 valid bilingual MCQ rounds with unique options", () => {
  expect(JP_DUELS.length).toBeGreaterThanOrEqual(14);
  expect(EN_DUELS.length).toBeGreaterThanOrEqual(14);

  const all = [...JP_DUELS, ...EN_DUELS];
  const ids = new Set(all.map((d) => d.id));
  expect(ids.size).toBe(all.length);

  for (const duel of all) {
    expect(duel.options.length).toBe(4);
    expect(new Set(duel.options).size).toBe(4);
    if (duel.optionsEn) {
      expect(duel.optionsEn.length).toBe(4);
      expect(new Set(duel.optionsEn).size).toBe(4);
    }
    expect(duel.correctIdx).toBeGreaterThanOrEqual(0);
    expect(duel.correctIdx).toBeLessThan(4);
  }
});

test("pickSessionSlice prioritizes unseen rounds across replays without duplicates inside a session", () => {
  const firstRun = pickSessionSlice(JP_DUELS, 8);
  expect(firstRun.length).toBe(8);
  expect(new Set(firstRun.map((d) => d.id)).size).toBe(8);

  const excluded = new Set(firstRun.map((d) => d.id));
  const secondRun = pickSessionSlice(JP_DUELS, 8, excluded);
  expect(secondRun.length).toBe(8);
  expect(new Set(secondRun.map((d) => d.id)).size).toBe(8);

  const unseenInPool = JP_DUELS.length - excluded.size;
  const freshHits = secondRun.filter((d) => !excluded.has(d.id)).length;
  expect(freshHits).toBe(unseenInPool);
});
