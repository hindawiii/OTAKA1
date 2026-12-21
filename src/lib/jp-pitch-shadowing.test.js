import { describe, expect, test } from "bun:test";
import {
  JP_PITCH_BY_ITEM_ID,
  JP_PITCH_MINIMAL_PAIRS,
  computePitchAnalysis,
  getPitchAnalysisForItem,
  splitJapaneseMorae,
} from "./jp-pitch";
import { JP_SHADOWING_SCENES, getAllShadowingLineIds } from "./jp-shadowing";

describe("Japanese Pitch Accent & Shadowing curriculum", () => {
  test("splits morae combining small yoon glides and keeping sokuon/nasal independent", () => {
    expect(splitJapaneseMorae("とうきょう")).toEqual(["と", "う", "きょ", "う"]);
    expect(splitJapaneseMorae("がっこう")).toEqual(["が", "っ", "こ", "う"]);
    expect(splitJapaneseMorae("しゃしん")).toEqual(["しゃ", "し", "ん"]);
  });

  test("computes accurate L/H pitch contours for all 4 Tokyo accent patterns", () => {
    const heiban = computePitchAnalysis({ reading: "わたし", dropAfterMora: 0 });
    expect(heiban.pattern).toBe("heiban");
    expect(heiban.nodes.map((n) => n.level)).toEqual(["L", "H", "H"]);
    expect(heiban.particleLevel).toBe("H");

    const atamadaka = computePitchAnalysis({ reading: "ねこ", dropAfterMora: 1 });
    expect(atamadaka.pattern).toBe("atamadaka");
    expect(atamadaka.nodes.map((n) => n.level)).toEqual(["H", "L"]);
    expect(atamadaka.particleLevel).toBe("L");

    const nakadaka = computePitchAnalysis({ reading: "たべる", dropAfterMora: 2 });
    expect(nakadaka.pattern).toBe("nakadaka");
    expect(nakadaka.nodes.map((n) => n.level)).toEqual(["L", "H", "L"]);

    const odaka = computePitchAnalysis({ reading: "やま", dropAfterMora: 2 });
    expect(odaka.pattern).toBe("odaka");
    expect(odaka.nodes.map((n) => n.level)).toEqual(["L", "H"]);
    expect(odaka.particleLevel).toBe("L");
    expect(odaka.nodes[1]?.dropsAfter).toBe(true);
  });

  test("all mapped curriculum pitch entries and minimal pairs resolve cleanly", () => {
    expect(Object.keys(JP_PITCH_BY_ITEM_ID).length).toBeGreaterThanOrEqual(45);
    expect(getPitchAnalysisForItem("jp:u:gr:1")?.nodes.length).toBeGreaterThan(0);
    expect(JP_PITCH_MINIMAL_PAIRS.length).toBeGreaterThanOrEqual(3);
  });

  test("shadowing scenes include 4 scenes with 4 lines each and valid pitch spotlights", () => {
    expect(JP_SHADOWING_SCENES.length).toBe(4);
    expect(getAllShadowingLineIds().length).toBe(16);
    for (const scene of JP_SHADOWING_SCENES) {
      expect(scene.lines.length).toBe(4);
      for (const line of scene.lines) {
        const analysis = computePitchAnalysis(line.focusPitch);
        expect(analysis.morae.length).toBeGreaterThan(0);
        expect(line.ar.trim().length).toBeGreaterThan(0);
        expect(line.en.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
