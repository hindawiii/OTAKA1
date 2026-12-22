import { describe, expect, test } from "bun:test";
import { JP_PITCH_BY_ITEM_ID, computePitchAnalysis } from "@/lib/jp-pitch";
import {
  JP_DOMAINS,
  JP_DOMAIN_STATS,
  JP_LEARNING_UNITS,
  canUnlockDomain,
  getJpDomainById,
  getJpDomainIdForUnit,
  getJpDomainText,
  getJpDomainsByStatus,
  getUnitsForDomain,
} from "../jp-units";

describe("Japanese curriculum domain registry (Phase 0)", () => {
  test("defines 14 unique domains with complete bilingual metadata", () => {
    const ids = JP_DOMAINS.map((d) => d.id);
    expect(JP_DOMAINS.length).toBe(14);
    expect(new Set(ids).size).toBe(JP_DOMAINS.length);

    for (const domain of JP_DOMAINS) {
      expect(domain.jpLabel.trim().length).toBeGreaterThan(0);
      expect(domain.titleAr.trim().length).toBeGreaterThan(0);
      expect(domain.titleEn.trim().length).toBeGreaterThan(0);
      expect(domain.descAr.trim().length).toBeGreaterThan(0);
      expect(domain.descEn.trim().length).toBeGreaterThan(0);
      expect(domain.plannedUnits).toBeGreaterThan(0);
      expect(domain.topicHintsAr.length).toBeGreaterThan(0);
      expect(domain.topicHintsEn.length).toBe(domain.topicHintsAr.length);

      expect(getJpDomainText(domain, "ar").title).toBe(domain.titleAr);
      expect(getJpDomainText(domain, "en").title).toBe(domain.titleEn);
    }
  });

  test("derived stats match live, upcoming, and planned counts accurately", () => {
    const live = getJpDomainsByStatus("live");
    const upcoming = getJpDomainsByStatus("upcoming");
    const planned = getJpDomainsByStatus("planned");

    expect(JP_DOMAIN_STATS.total).toBe(14);
    expect(JP_DOMAIN_STATS.live).toBe(live.length);
    expect(JP_DOMAIN_STATS.upcoming).toBe(upcoming.length);
    expect(JP_DOMAIN_STATS.planned).toBe(planned.length);
    expect(live.length + upcoming.length + planned.length).toBe(14);
  });

  test("every live domain passes the unlock gate and has populated units", () => {
    for (const domain of getJpDomainsByStatus("live")) {
      expect(canUnlockDomain(domain, JP_LEARNING_UNITS)).toBe(true);
      const units = getUnitsForDomain(JP_LEARNING_UNITS, domain.id);
      expect(units.length).toBeGreaterThan(0);
    }
  });

  test("locked upcoming and planned domains never inject fake empty units", () => {
    const locked = JP_DOMAINS.filter((d) => d.status !== "live");
    for (const domain of locked) {
      expect(canUnlockDomain(domain, JP_LEARNING_UNITS)).toBe(false);
      expect(getUnitsForDomain(JP_LEARNING_UNITS, domain.id).length).toBe(0);
    }
  });

  test("all learning units map cleanly to live domains without losing legacy items", () => {
    expect(JP_LEARNING_UNITS.length).toBe(55);
    const totalItems = JP_LEARNING_UNITS.reduce((sum, u) => sum + u.items.length, 0);
    expect(totalItems).toBe(693);

    const allIds = JP_LEARNING_UNITS.flatMap((u) => u.items.map((item) => item.id));
    expect(new Set(allIds).size).toBe(allIds.length);

    for (const unit of JP_LEARNING_UNITS) {
      const domainId = getJpDomainIdForUnit(unit);
      const domain = getJpDomainById(domainId);
      expect(domain).toBeDefined();
      expect(domain?.status).toBe("live");
    }
  });

  test("Phase 1.1 actions_feelings domain has 6 units, 82 unique words, examples, and pitch specs", () => {
    const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, "actions_feelings");
    expect(domainUnits.length).toBe(6);

    const items = domainUnits.flatMap((u) => u.items);
    expect(items.length).toBe(82);

    const jpWords = items.map((item) => item.jp);
    expect(new Set(jpWords).size).toBe(jpWords.length);

    for (const item of items) {
      expect(item.jlptLevel).toBe("N5");
      expect(item.partOfSpeech).toBeDefined();
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);
    }

    // Every new Phase 1.1 item has a verified Tokyo pitch accent entry
    const newItems = items.filter(
      (item) => !item.id.startsWith("jp:u:vb:") && !item.id.startsWith("jp:u:adj:"),
    );
    expect(newItems.length).toBe(58);
    for (const item of newItems) {
      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }
  });

  test("Phase 1.2 food_drinks domain is live with 4 units, 56 unique words, examples, and pitch specs", () => {
    const domain = getJpDomainById("food_drinks");
    expect(domain?.status).toBe("live");

    const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, "food_drinks");
    expect(domainUnits.length).toBe(4);

    const items = domainUnits.flatMap((u) => u.items);
    expect(items.length).toBe(56);

    // Ensure no duplicates inside food_drinks OR against existing curriculum entries
    const otherJpWords = new Set(
      JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== "food_drinks").flatMap((u) =>
        u.items.map((item) => item.jp),
      ),
    );
    const seen = new Set();
    for (const item of items) {
      expect(seen.has(item.jp)).toBe(false);
      expect(otherJpWords.has(item.jp)).toBe(false);
      seen.add(item.jp);

      expect(item.jlptLevel).toBe("N5");
      expect(item.partOfSpeech).toBeDefined();
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);

      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }
  });

  test("Phase 1.3 home_daily and weather_nature domains are live with 7 units, 84 unique words, examples, and pitch specs", () => {
    for (const [domainId, expectedUnits, expectedItems] of [
      ["home_daily", 4, 48],
      ["weather_nature", 3, 36],
    ]) {
      const domain = getJpDomainById(domainId);
      expect(domain?.status).toBe("live");

      const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, domainId);
      expect(domainUnits.length).toBe(expectedUnits);

      const items = domainUnits.flatMap((u) => u.items);
      expect(items.length).toBe(expectedItems);

      const otherJpWords = new Set(
        JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== domainId).flatMap((u) =>
          u.items.map((item) => item.jp),
        ),
      );
      const seen = new Set();
      for (const item of items) {
        expect(seen.has(item.jp)).toBe(false);
        expect(otherJpWords.has(item.jp)).toBe(false);
        seen.add(item.jp);

        expect(item.jlptLevel).toBe("N5");
        expect(item.partOfSpeech).toBeDefined();
        expect(item.example?.jp.trim().length).toBeGreaterThan(0);
        expect(item.example?.ar.trim().length).toBeGreaterThan(0);
        expect(item.example?.en.trim().length).toBeGreaterThan(0);

        const spec = JP_PITCH_BY_ITEM_ID[item.id];
        expect(spec).toBeDefined();
        expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
      }
    }
  });

  test("Phase 2.1 clothes_shopping domain is live with 3 units, 38 unique words, examples, and pitch specs", () => {
    const domain = getJpDomainById("clothes_shopping");
    expect(domain?.status).toBe("live");

    const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, "clothes_shopping");
    expect(domainUnits.length).toBe(3);

    const items = domainUnits.flatMap((u) => u.items);
    expect(items.length).toBe(38);

    const otherJpWords = new Set(
      JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== "clothes_shopping").flatMap((u) =>
        u.items.map((item) => item.jp),
      ),
    );
    const seen = new Set();
    for (const item of items) {
      expect(seen.has(item.jp)).toBe(false);
      expect(otherJpWords.has(item.jp)).toBe(false);
      seen.add(item.jp);

      expect(item.jlptLevel).toBe("N5");
      expect(item.partOfSpeech).toBeDefined();
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);

      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }
  });

  test("Phase 2.2 travel_places domain has 4 units, 48 unique words, examples, and pitch specs", () => {
    const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, "travel_places");
    expect(domainUnits.length).toBe(4);

    const items = domainUnits.flatMap((u) => u.items);
    expect(items.length).toBe(48);

    const otherJpWords = new Set(
      JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== "travel_places").flatMap((u) =>
        u.items.map((item) => item.jp),
      ),
    );
    const seen = new Set();
    for (const item of items) {
      expect(seen.has(item.jp)).toBe(false);
      expect(otherJpWords.has(item.jp)).toBe(false);
      seen.add(item.jp);

      expect(item.jlptLevel).toBe("N5");
      expect(item.partOfSpeech).toBeDefined();
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);
    }

    const newItems = items.filter((item) => !item.id.startsWith("jp:u:pl:"));
    expect(newItems.length).toBe(36);
    for (const item of newItems) {
      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }
  });

  test("Phase 2.3 health_body and school_world domains complete all 11 N5 domains with 6 units, 72 unique words, examples, and pitch specs", () => {
    const liveN5 = JP_DOMAINS.filter((d) => d.level === "N5" && d.status === "live");
    expect(liveN5.length).toBe(11);
    expect(getJpDomainsByStatus("upcoming").length).toBe(0);

    for (const [domainId, expectedUnits, expectedItems] of [
      ["health_body", 3, 36],
      ["school_world", 3, 36],
    ]) {
      const domain = getJpDomainById(domainId);
      expect(domain?.status).toBe("live");

      const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, domainId);
      expect(domainUnits.length).toBe(expectedUnits);

      const items = domainUnits.flatMap((u) => u.items);
      expect(items.length).toBe(expectedItems);

      const otherJpWords = new Set(
        JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== domainId).flatMap((u) =>
          u.items.map((item) => item.jp),
        ),
      );
      const seen = new Set();
      for (const item of items) {
        expect(seen.has(item.jp)).toBe(false);
        expect(otherJpWords.has(item.jp)).toBe(false);
        seen.add(item.jp);

        expect(item.jlptLevel).toBe("N5");
        expect(item.partOfSpeech).toBeDefined();
        expect(item.example?.jp.trim().length).toBeGreaterThan(0);
        expect(item.example?.ar.trim().length).toBeGreaterThan(0);
        expect(item.example?.en.trim().length).toBeGreaterThan(0);

        const spec = JP_PITCH_BY_ITEM_ID[item.id];
        expect(spec).toBeDefined();
        expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
      }
    }
  });

  test("Phase 3 kanji domain has 4 units, 50 unique single-kanji cards, examples, and pitch specs", () => {
    const domain = getJpDomainById("kanji");
    expect(domain?.status).toBe("live");

    const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, "kanji");
    expect(domainUnits.length).toBe(4);

    const items = domainUnits.flatMap((u) => u.items);
    expect(items.length).toBe(50);

    const otherJpWords = new Set(
      JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== "kanji").flatMap((u) =>
        u.items.map((item) => item.jp),
      ),
    );
    const seen = new Set();
    for (const item of items) {
      expect(seen.has(item.jp)).toBe(false);
      expect(otherJpWords.has(item.jp)).toBe(false);
      seen.add(item.jp);

      expect(item.jlptLevel).toBe("N5");
      expect(item.partOfSpeech).toBe("kanji");
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);

      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }
  });

  test("Phase 4.1 work_society unlocks the first N4 domain with 4 units, 48 unique words, examples, and pitch specs", () => {
    const domain = getJpDomainById("work_society");
    expect(domain?.status).toBe("live");
    expect(domain?.level).toBe("N4");

    const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, "work_society");
    expect(domainUnits.length).toBe(4);

    const items = domainUnits.flatMap((u) => u.items);
    expect(items.length).toBe(48);

    const otherJpWords = new Set(
      JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== "work_society").flatMap((u) =>
        u.items.map((item) => item.jp),
      ),
    );
    const seen = new Set();
    for (const item of items) {
      expect(seen.has(item.jp)).toBe(false);
      expect(otherJpWords.has(item.jp)).toBe(false);
      seen.add(item.jp);

      expect(item.jlptLevel).toBe("N4");
      expect(item.partOfSpeech).toBeDefined();
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);

      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }
  });

  test("Phase 4.2 tech_tools unlocks the second N4 domain with 3 units, 36 unique words, examples, and pitch specs", () => {
    const domain = getJpDomainById("tech_tools");
    expect(domain?.status).toBe("live");
    expect(domain?.level).toBe("N4");

    const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, "tech_tools");
    expect(domainUnits.length).toBe(3);

    const items = domainUnits.flatMap((u) => u.items);
    expect(items.length).toBe(36);

    const otherJpWords = new Set(
      JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== "tech_tools").flatMap((u) =>
        u.items.map((item) => item.jp),
      ),
    );
    const seen = new Set();
    for (const item of items) {
      expect(seen.has(item.jp)).toBe(false);
      expect(otherJpWords.has(item.jp)).toBe(false);
      seen.add(item.jp);

      expect(item.jlptLevel).toBe("N4");
      expect(item.partOfSpeech).toBeDefined();
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);

      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }
  });

  test("Phase 4.3 wildlife unlocks the 14th and final domain (all 14 live, 0 locked) with 3 units and 36 unique words", () => {
    const domain = getJpDomainById("wildlife");
    expect(domain?.status).toBe("live");
    expect(domain?.level).toBe("N4");
    expect(getJpDomainsByStatus("live").length).toBe(14);
    expect(getJpDomainsByStatus("upcoming").length).toBe(0);
    expect(getJpDomainsByStatus("planned").length).toBe(0);

    const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, "wildlife");
    expect(domainUnits.length).toBe(3);

    const items = domainUnits.flatMap((u) => u.items);
    expect(items.length).toBe(36);

    const otherJpWords = new Set(
      JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== "wildlife").flatMap((u) =>
        u.items.map((item) => item.jp),
      ),
    );
    const seen = new Set();
    for (const item of items) {
      expect(seen.has(item.jp)).toBe(false);
      expect(otherJpWords.has(item.jp)).toBe(false);
      seen.add(item.jp);

      expect(item.jlptLevel).toBe("N4");
      expect(item.partOfSpeech).toBeDefined();
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);

      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }
  });

  test("Phase 5 arts_culture completes the roadmap with 4 units, 48 unique cultural & anime items, examples, and pitch specs", () => {
    const domain = getJpDomainById("arts_culture");
    expect(domain?.status).toBe("live");

    const domainUnits = getUnitsForDomain(JP_LEARNING_UNITS, "arts_culture");
    expect(domainUnits.length).toBe(4);

    const items = domainUnits.flatMap((u) => u.items);
    expect(items.length).toBe(48);

    const otherJpWords = new Set(
      JP_LEARNING_UNITS.filter((u) => getJpDomainIdForUnit(u) !== "arts_culture").flatMap((u) =>
        u.items.map((item) => item.jp),
      ),
    );
    const seen = new Set();
    for (const item of items) {
      expect(seen.has(item.jp)).toBe(false);
      expect(otherJpWords.has(item.jp)).toBe(false);
      seen.add(item.jp);

      expect(item.jlptLevel).toBe("N5");
      expect(item.partOfSpeech).toBeDefined();
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);

      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }
  });

  test("Phase أ.1 guarantees 100% example, metadata, and pitch coverage across all 693 curriculum items with zero orphan pitch keys", () => {
    const allItems = JP_LEARNING_UNITS.flatMap((u) => u.items);
    expect(allItems.length).toBe(693);

    const itemIds = new Set();
    for (const item of allItems) {
      expect(itemIds.has(item.id)).toBe(false);
      itemIds.add(item.id);

      expect(item.jlptLevel).toBeDefined();
      expect(item.partOfSpeech).toBeDefined();
      expect(item.example?.jp.trim().length).toBeGreaterThan(0);
      expect(item.example?.ar.trim().length).toBeGreaterThan(0);
      expect(item.example?.en.trim().length).toBeGreaterThan(0);
      expect(item.example?.romaji?.trim().length).toBeGreaterThan(0);
      expect(item.example?.speakText?.trim().length).toBeGreaterThan(0);

      const spec = JP_PITCH_BY_ITEM_ID[item.id];
      expect(spec).toBeDefined();
      expect(computePitchAnalysis(spec).morae.length).toBeGreaterThan(0);
    }

    const pitchKeys = Object.keys(JP_PITCH_BY_ITEM_ID);
    const orphanKeys = pitchKeys.filter((id) => !itemIds.has(id));
    expect(orphanKeys).toEqual([]);

    expect(JP_PITCH_BY_ITEM_ID["jp:u:gr:5"]?.reading).toBe("おやすみなさい");
    expect(JP_PITCH_BY_ITEM_ID["jp:u:vb:3"]?.reading).toBe("かえる");
    expect(JP_PITCH_BY_ITEM_ID["jp:u:adj:5"]?.reading).toBe("たかい");
  });
});
