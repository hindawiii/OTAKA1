import fs from "node:fs";
import path from "node:path";
import { expect, test } from "bun:test";
import { JP_LEARNING_UNITS } from "@/components/rooms/jp-units";
import {
  convertRomajiInput,
  detectWritingTargetScript,
  getAcceptedJapaneseReadings,
  matchesJapaneseTyping,
} from "./jp-kana";
import { getCalligraphyStrokeOutline } from "./jp-strokes";
import { JP_VISUAL_CUE_BY_ITEM_ID, getVisualCueForItem } from "./jp-visual-cues";

test("wanakana helpers convert live Romaji IME input accurately for Hiragana and Katakana", () => {
  expect(convertRomajiInput("konnnichiha", "hiragana")).toBe("こんにちは");
  expect(convertRomajiInput("arigatou", "hiragana")).toBe("ありがとう");
  expect(convertRomajiInput("nn", "hiragana")).toBe("ん");
  expect(convertRomajiInput("ko-hi-", "katakana")).toBe("コーヒー");

  expect(detectWritingTargetScript({ jp: "コーヒー", furigana: undefined, romaji: "kōhī" })).toBe(
    "katakana",
  );
  expect(detectWritingTargetScript({ jp: "食べる", furigana: "たべる", romaji: "taberu" })).toBe(
    "hiragana",
  );
});

test("matchesJapaneseTyping accepts Kanji, Furigana readings, Kana, and Romaji variants while rejecting wrong inputs", () => {
  const kanjiEntry = {
    jp: "食べる",
    furigana: "たべる",
    romaji: "taberu",
    speakText: "食べる",
  };
  expect(matchesJapaneseTyping("食べる", kanjiEntry)).toBe(true);
  expect(matchesJapaneseTyping("たべる", kanjiEntry)).toBe(true);
  expect(matchesJapaneseTyping("taberu", kanjiEntry)).toBe(true);
  expect(matchesJapaneseTyping("nomu", kanjiEntry)).toBe(false);

  const variantEntry = {
    jp: "金",
    furigana: "きん · かね",
    romaji: "kin / kane",
    speakText: "かね",
  };
  expect(getAcceptedJapaneseReadings(variantEntry)).toContain("きん");
  expect(getAcceptedJapaneseReadings(variantEntry)).toContain("かね");
  expect(matchesJapaneseTyping("kin", variantEntry)).toBe(true);
  expect(matchesJapaneseTyping("kane", variantEntry)).toBe(true);

  const katakanaEntry = {
    jp: "コーヒー",
    romaji: "kōhī",
    speakText: "コーヒー",
  };
  expect(matchesJapaneseTyping("ko-hi-", katakanaEntry)).toBe(true);
  expect(matchesJapaneseTyping("コーヒー", katakanaEntry)).toBe(true);
  // Missing prolonged vowel mark ー should not match silently
  expect(matchesJapaneseTyping("kohi", katakanaEntry)).toBe(false);
});

test("all mapped OpenMoji visual cues resolve to existing curriculum items and valid local SVGs", () => {
  const allItemIds = new Set(JP_LEARNING_UNITS.flatMap((u) => u.items.map((it) => it.id)));
  const entries = Object.entries(JP_VISUAL_CUE_BY_ITEM_ID);
  expect(entries.length).toBeGreaterThanOrEqual(75);

  for (const [itemId, spec] of entries) {
    expect(allItemIds.has(itemId)).toBe(true);
    expect(getVisualCueForItem(itemId)).toEqual(spec);

    const diskPath = path.join(process.cwd(), "public", spec.src.replace(/^\//, ""));
    expect(fs.existsSync(diskPath)).toBe(true);
    const content = fs.readFileSync(diskPath, "utf8");
    expect(content.includes("<svg")).toBe(true);
    expect(content.toLowerCase().includes("<script")).toBe(false);
  }
});

test("perfect-freehand getCalligraphyStrokeOutline generates closed brush polygons", () => {
  expect(getCalligraphyStrokeOutline([], 280)).toEqual([]);

  const tapOutline = getCalligraphyStrokeOutline([[50, 50]], 280);
  expect(tapOutline.length).toBeGreaterThanOrEqual(3);

  const strokeOutline = getCalligraphyStrokeOutline(
    [
      [15, 25],
      [45, 26],
      [85, 25],
    ],
    280,
  );
  expect(strokeOutline.length).toBeGreaterThanOrEqual(6);
});
