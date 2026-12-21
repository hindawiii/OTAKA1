import { describe, expect, test } from "bun:test";
import {
  JP_CONJUGATION_DRILLS,
  JP_PARTICLE_DRILLS,
  buildGrammarDrillSession,
  getGrammarDrillPool,
} from "./jp-grammar-drills";

describe("Japanese N5 particle & conjugation drills", () => {
  test("particle and conjugation decks contain valid bilingual entries with unique distractors", () => {
    expect(JP_PARTICLE_DRILLS.length).toBeGreaterThanOrEqual(12);
    expect(JP_CONJUGATION_DRILLS.length).toBeGreaterThanOrEqual(12);

    for (const p of JP_PARTICLE_DRILLS) {
      expect(p.fullJp.includes(p.answerParticle)).toBe(true);
      const uniqueChoices = new Set([p.answerParticle, ...p.distractors]);
      expect(uniqueChoices.size).toBe(4);
      expect(p.explainAr.trim().length).toBeGreaterThan(0);
      expect(p.explainEn.trim().length).toBeGreaterThan(0);
    }

    for (const c of JP_CONJUGATION_DRILLS) {
      const uniqueForms = new Set([c.answerJp, ...c.distractors.map((d) => d.jp)]);
      expect(uniqueForms.size).toBe(4);
      expect(c.explainAr.trim().length).toBeGreaterThan(0);
      expect(c.explainEn.trim().length).toBeGreaterThan(0);
    }
  });

  test("buildGrammarDrillSession prioritizes weak items and builds 4 options per question", () => {
    const weakSet = new Set(["jp:u:vb:8", "jp:gd:pt:5"]);

    const conjSession = buildGrammarDrillSession("conjugation", 8, weakSet);
    expect(conjSession).toHaveLength(8);
    expect(conjSession[0]?.item.linkedItemId).toBe("jp:u:vb:8");
    for (const q of conjSession) {
      expect(q.options).toHaveLength(4);
      expect(q.options.some((opt) => opt.id === q.correctOptionId)).toBe(true);
    }

    const ptSession = buildGrammarDrillSession("particles", 8, weakSet);
    expect(ptSession).toHaveLength(8);
    expect(ptSession[0]?.item.id).toBe("jp:gd:pt:5");
    expect(getGrammarDrillPool("particles").length).toBe(JP_PARTICLE_DRILLS.length);
  });
});
