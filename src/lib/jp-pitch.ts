import { ACTIONS_FEELINGS_PITCH_ENTRIES } from "@/components/rooms/jp-domains/actions-feelings";
import { FOOD_DRINKS_PITCH_ENTRIES } from "@/components/rooms/jp-domains/food-drinks";
import { HOME_DAILY_PITCH_ENTRIES } from "@/components/rooms/jp-domains/home-daily";
import { WEATHER_NATURE_PITCH_ENTRIES } from "@/components/rooms/jp-domains/weather-nature";
import { CLOTHES_SHOPPING_PITCH_ENTRIES } from "@/components/rooms/jp-domains/clothes-shopping";
import { TRAVEL_PLACES_PITCH_ENTRIES } from "@/components/rooms/jp-domains/travel-places";
import { HEALTH_BODY_PITCH_ENTRIES } from "@/components/rooms/jp-domains/health-body";
import { SCHOOL_WORLD_PITCH_ENTRIES } from "@/components/rooms/jp-domains/school-world";
import { KANJI_EXTRA_PITCH_ENTRIES } from "@/components/rooms/jp-domains/kanji-extra";
import { WORK_SOCIETY_PITCH_ENTRIES } from "@/components/rooms/jp-domains/work-society";
import { TECH_TOOLS_PITCH_ENTRIES } from "@/components/rooms/jp-domains/tech-tools";
import { WILDLIFE_PITCH_ENTRIES } from "@/components/rooms/jp-domains/wildlife";
import { ARTS_CULTURE_EXTRA_PITCH_ENTRIES } from "@/components/rooms/jp-domains/arts-culture";

export type PitchPatternKind = "heiban" | "atamadaka" | "nakadaka" | "odaka";

export type MoraPitchLevel = "H" | "L";

export interface PitchContourSpec {
  reading: string;
  /** 0 = Heiban (flat), 1 = Atamadaka, 2..N-1 = Nakadaka, N = Odaka */
  dropAfterMora: number;
}

export interface PitchContourNode {
  mora: string;
  level: MoraPitchLevel;
  dropsAfter: boolean;
}

export interface PitchAnalysis {
  reading: string;
  morae: string[];
  dropAfterMora: number;
  pattern: PitchPatternKind;
  nodes: PitchContourNode[];
  particleLevel: MoraPitchLevel;
}

const SMALL_YOOON = new Set([
  "ゃ",
  "ゅ",
  "ょ",
  "ぁ",
  "ぃ",
  "ぅ",
  "ぇ",
  "ぉ",
  "ャ",
  "ュ",
  "ョ",
  "ァ",
  "ィ",
  "ゥ",
  "ェ",
  "ォ",
]);

/**
 * Splits a kana string into Japanese morae (combining small ゃ/ゅ/ょ with the preceding kana,
 * while keeping っ/ー/ん as independent morae).
 */
export function splitJapaneseMorae(reading: string): string[] {
  const cleaned = reading.replace(/[^ぁ-んァ-ヶー]/g, "");
  const out: string[] = [];
  for (const ch of Array.from(cleaned)) {
    if (SMALL_YOOON.has(ch) && out.length > 0) {
      out[out.length - 1] += ch;
    } else {
      out.push(ch);
    }
  }
  return out;
}

export function classifyPitchPattern(moraCount: number, dropAfterMora: number): PitchPatternKind {
  if (dropAfterMora <= 0) return "heiban";
  if (dropAfterMora === 1) return "atamadaka";
  if (moraCount > 0 && dropAfterMora >= moraCount) return "odaka";
  return "nakadaka";
}

/**
 * Computes Standard Tokyo Japanese pitch contour (L/H per mora + following particle height).
 */
export function computePitchAnalysis(spec: PitchContourSpec): PitchAnalysis {
  const morae = splitJapaneseMorae(spec.reading);
  const n = morae.length;
  const drop = Math.max(0, Math.min(n, spec.dropAfterMora));
  const pattern = classifyPitchPattern(n, drop);

  const nodes: PitchContourNode[] = morae.map((mora, idx) => {
    const pos = idx + 1;
    let level: MoraPitchLevel;
    if (drop === 1) {
      level = pos === 1 ? "H" : "L";
    } else if (drop === 0) {
      level = pos === 1 ? "L" : "H";
    } else {
      level = pos >= 2 && pos <= drop ? "H" : "L";
    }
    return {
      mora,
      level,
      dropsAfter: drop > 0 && pos === drop,
    };
  });

  const particleLevel: MoraPitchLevel = drop === 0 ? "H" : "L";

  return {
    reading: spec.reading,
    morae,
    dropAfterMora: drop,
    pattern,
    nodes,
    particleLevel,
  };
}

/**
 * Verified Tokyo Standard Pitch Accent entries keyed by curriculum item ID.
 */
export const JP_PITCH_BY_ITEM_ID: Readonly<Record<string, PitchContourSpec>> = {
  // Greetings (14)
  "jp:u:gr:1": { reading: "おはようございます", dropAfterMora: 7 },
  "jp:u:gr:2": { reading: "おはよう", dropAfterMora: 0 },
  "jp:u:gr:3": { reading: "こんにちは", dropAfterMora: 5 },
  "jp:u:gr:4": { reading: "こんばんは", dropAfterMora: 5 },
  "jp:u:gr:5": { reading: "おやすみなさい", dropAfterMora: 6 },
  "jp:u:gr:6": { reading: "さようなら", dropAfterMora: 4 },
  "jp:u:gr:7": { reading: "またあした", dropAfterMora: 5 },
  "jp:u:gr:8": { reading: "はじめまして", dropAfterMora: 4 },
  "jp:u:gr:9": { reading: "よろしくおねがいします", dropAfterMora: 10 },
  "jp:u:gr:10": { reading: "ありがとうございます", dropAfterMora: 7 },
  "jp:u:gr:11": { reading: "どういたしまして", dropAfterMora: 6 },
  "jp:u:gr:12": { reading: "すみません", dropAfterMora: 4 },
  "jp:u:gr:13": { reading: "ごめんなさい", dropAfterMora: 5 },
  "jp:u:gr:14": { reading: "いただきます", dropAfterMora: 5 },
  // Pronouns (10)
  "jp:u:pr:1": { reading: "わたし", dropAfterMora: 0 },
  "jp:u:pr:2": { reading: "ぼく", dropAfterMora: 1 },
  "jp:u:pr:3": { reading: "おれ", dropAfterMora: 0 },
  "jp:u:pr:4": { reading: "あなた", dropAfterMora: 2 },
  "jp:u:pr:5": { reading: "かれ", dropAfterMora: 1 },
  "jp:u:pr:6": { reading: "かのじょ", dropAfterMora: 1 },
  "jp:u:pr:7": { reading: "わたしたち", dropAfterMora: 0 },
  "jp:u:pr:8": { reading: "これ", dropAfterMora: 0 },
  "jp:u:pr:9": { reading: "それ", dropAfterMora: 0 },
  "jp:u:pr:10": { reading: "あれ", dropAfterMora: 0 },
  // Numbers (18)
  "jp:u:num:0": { reading: "ゼロ", dropAfterMora: 1 },
  "jp:u:num:1": { reading: "いち", dropAfterMora: 2 },
  "jp:u:num:2": { reading: "に", dropAfterMora: 1 },
  "jp:u:num:3": { reading: "さん", dropAfterMora: 0 },
  "jp:u:num:4": { reading: "よん", dropAfterMora: 1 },
  "jp:u:num:5": { reading: "ご", dropAfterMora: 1 },
  "jp:u:num:6": { reading: "ろく", dropAfterMora: 2 },
  "jp:u:num:7": { reading: "なな", dropAfterMora: 1 },
  "jp:u:num:8": { reading: "はち", dropAfterMora: 2 },
  "jp:u:num:9": { reading: "きゅう", dropAfterMora: 1 },
  "jp:u:num:10": { reading: "じゅう", dropAfterMora: 1 },
  "jp:u:num:15": { reading: "じゅうご", dropAfterMora: 1 },
  "jp:u:num:19": { reading: "じゅうきゅう", dropAfterMora: 1 },
  "jp:u:num:20": { reading: "にじゅう", dropAfterMora: 1 },
  "jp:u:num:50": { reading: "ごじゅう", dropAfterMora: 2 },
  "jp:u:num:70": { reading: "ななじゅう", dropAfterMora: 2 },
  "jp:u:num:100": { reading: "ひゃく", dropAfterMora: 2 },
  "jp:u:num:1000": { reading: "せん", dropAfterMora: 1 },
  // Colors (12)
  "jp:u:col:1": { reading: "あか", dropAfterMora: 1 },
  "jp:u:col:2": { reading: "あお", dropAfterMora: 1 },
  "jp:u:col:3": { reading: "しろ", dropAfterMora: 1 },
  "jp:u:col:4": { reading: "くろ", dropAfterMora: 1 },
  "jp:u:col:5": { reading: "きいろ", dropAfterMora: 0 },
  "jp:u:col:6": { reading: "みどり", dropAfterMora: 1 },
  "jp:u:col:7": { reading: "オレンジ", dropAfterMora: 2 },
  "jp:u:col:8": { reading: "ピンク", dropAfterMora: 1 },
  "jp:u:col:9": { reading: "むらさき", dropAfterMora: 2 },
  "jp:u:col:10": { reading: "ちゃいろ", dropAfterMora: 0 },
  "jp:u:col:11": { reading: "はいいろ", dropAfterMora: 0 },
  "jp:u:col:12": { reading: "きんいろ", dropAfterMora: 0 },
  // Time (12)
  "jp:u:tm:1": { reading: "じ", dropAfterMora: 1 },
  "jp:u:tm:2": { reading: "ふん", dropAfterMora: 1 },
  "jp:u:tm:3": { reading: "びょう", dropAfterMora: 1 },
  "jp:u:tm:4": { reading: "いま", dropAfterMora: 1 },
  "jp:u:tm:5": { reading: "はん", dropAfterMora: 1 },
  "jp:u:tm:6": { reading: "あさ", dropAfterMora: 1 },
  "jp:u:tm:7": { reading: "ひる", dropAfterMora: 2 },
  "jp:u:tm:8": { reading: "よる", dropAfterMora: 1 },
  "jp:u:tm:9": { reading: "きょう", dropAfterMora: 1 },
  "jp:u:tm:10": { reading: "あした", dropAfterMora: 3 },
  "jp:u:tm:11": { reading: "きのう", dropAfterMora: 2 },
  "jp:u:tm:12": { reading: "まいにち", dropAfterMora: 1 },
  // Days & Seasons (15)
  "jp:u:ds:1": { reading: "げつようび", dropAfterMora: 3 },
  "jp:u:ds:2": { reading: "かようび", dropAfterMora: 2 },
  "jp:u:ds:3": { reading: "すいようび", dropAfterMora: 3 },
  "jp:u:ds:4": { reading: "もくようび", dropAfterMora: 3 },
  "jp:u:ds:5": { reading: "きんようび", dropAfterMora: 3 },
  "jp:u:ds:6": { reading: "どようび", dropAfterMora: 2 },
  "jp:u:ds:7": { reading: "にちようび", dropAfterMora: 3 },
  "jp:u:ds:8": { reading: "はる", dropAfterMora: 1 },
  "jp:u:ds:9": { reading: "なつ", dropAfterMora: 2 },
  "jp:u:ds:10": { reading: "あき", dropAfterMora: 1 },
  "jp:u:ds:11": { reading: "ふゆ", dropAfterMora: 2 },
  "jp:u:ds:12": { reading: "こんしゅう", dropAfterMora: 0 },
  "jp:u:ds:13": { reading: "らいしゅう", dropAfterMora: 0 },
  "jp:u:ds:14": { reading: "こんげつ", dropAfterMora: 0 },
  "jp:u:ds:15": { reading: "ことし", dropAfterMora: 0 },
  // Family & People (14)
  "jp:u:fm:1": { reading: "かぞく", dropAfterMora: 1 },
  "jp:u:fm:2": { reading: "ちち", dropAfterMora: 1 },
  "jp:u:fm:3": { reading: "はは", dropAfterMora: 1 },
  "jp:u:fm:4": { reading: "あに", dropAfterMora: 1 },
  "jp:u:fm:5": { reading: "あね", dropAfterMora: 0 },
  "jp:u:fm:6": { reading: "おとうと", dropAfterMora: 4 },
  "jp:u:fm:7": { reading: "いもうと", dropAfterMora: 4 },
  "jp:u:fm:8": { reading: "そふ", dropAfterMora: 1 },
  "jp:u:fm:9": { reading: "そぼ", dropAfterMora: 1 },
  "jp:u:fm:10": { reading: "ともだち", dropAfterMora: 0 },
  "jp:u:fm:11": { reading: "せんせい", dropAfterMora: 3 },
  "jp:u:fm:12": { reading: "がくせい", dropAfterMora: 0 },
  "jp:u:fm:13": { reading: "おとこのひと", dropAfterMora: 5 },
  "jp:u:fm:14": { reading: "おんなのひと", dropAfterMora: 5 },
  // Verbs N5 (12)
  "jp:u:vb:1": { reading: "いく", dropAfterMora: 0 },
  "jp:u:vb:2": { reading: "くる", dropAfterMora: 1 },
  "jp:u:vb:3": { reading: "かえる", dropAfterMora: 1 },
  "jp:u:vb:4": { reading: "たべる", dropAfterMora: 2 },
  "jp:u:vb:5": { reading: "のむ", dropAfterMora: 1 },
  "jp:u:vb:6": { reading: "みる", dropAfterMora: 1 },
  "jp:u:vb:7": { reading: "きく", dropAfterMora: 0 },
  "jp:u:vb:8": { reading: "よむ", dropAfterMora: 1 },
  "jp:u:vb:9": { reading: "かく", dropAfterMora: 1 },
  "jp:u:vb:10": { reading: "はなす", dropAfterMora: 2 },
  "jp:u:vb:11": { reading: "かう", dropAfterMora: 0 },
  "jp:u:vb:12": { reading: "べんきょうする", dropAfterMora: 0 },
  // Adjectives N5 (12)
  "jp:u:adj:1": { reading: "おおきい", dropAfterMora: 3 },
  "jp:u:adj:2": { reading: "ちいさい", dropAfterMora: 3 },
  "jp:u:adj:3": { reading: "あたらしい", dropAfterMora: 4 },
  "jp:u:adj:4": { reading: "ふるい", dropAfterMora: 2 },
  "jp:u:adj:5": { reading: "たかい", dropAfterMora: 2 },
  "jp:u:adj:6": { reading: "やすい", dropAfterMora: 2 },
  "jp:u:adj:7": { reading: "たのしい", dropAfterMora: 3 },
  "jp:u:adj:8": { reading: "むずかしい", dropAfterMora: 0 },
  "jp:u:adj:9": { reading: "おいしい", dropAfterMora: 3 },
  "jp:u:adj:10": { reading: "すき", dropAfterMora: 2 },
  "jp:u:adj:11": { reading: "しずか", dropAfterMora: 1 },
  "jp:u:adj:12": { reading: "げんき", dropAfterMora: 1 },
  // Places N5 (12)
  "jp:u:pl:1": { reading: "がっこう", dropAfterMora: 0 },
  "jp:u:pl:2": { reading: "いえ", dropAfterMora: 2 },
  "jp:u:pl:3": { reading: "えき", dropAfterMora: 1 },
  "jp:u:pl:4": { reading: "びょういん", dropAfterMora: 0 },
  "jp:u:pl:5": { reading: "としょかん", dropAfterMora: 2 },
  "jp:u:pl:6": { reading: "みせ", dropAfterMora: 2 },
  "jp:u:pl:7": { reading: "うえ", dropAfterMora: 0 },
  "jp:u:pl:8": { reading: "した", dropAfterMora: 0 },
  "jp:u:pl:9": { reading: "まえ", dropAfterMora: 1 },
  "jp:u:pl:10": { reading: "うしろ", dropAfterMora: 0 },
  "jp:u:pl:11": { reading: "みぎ", dropAfterMora: 0 },
  "jp:u:pl:12": { reading: "ひだり", dropAfterMora: 0 },
  // Kanji Kun/On common words (14)
  "jp:u:kj:1": { reading: "にち", dropAfterMora: 1 },
  "jp:u:kj:2": { reading: "つき", dropAfterMora: 2 },
  "jp:u:kj:3": { reading: "ひ", dropAfterMora: 1 },
  "jp:u:kj:4": { reading: "みず", dropAfterMora: 0 },
  "jp:u:kj:5": { reading: "き", dropAfterMora: 1 },
  "jp:u:kj:6": { reading: "かね", dropAfterMora: 0 },
  "jp:u:kj:7": { reading: "つち", dropAfterMora: 2 },
  "jp:u:kj:8": { reading: "ひと", dropAfterMora: 0 },
  "jp:u:kj:9": { reading: "くち", dropAfterMora: 0 },
  "jp:u:kj:10": { reading: "やま", dropAfterMora: 2 },
  "jp:u:kj:11": { reading: "かわ", dropAfterMora: 2 },
  "jp:u:kj:12": { reading: "だい", dropAfterMora: 1 },
  "jp:u:kj:13": { reading: "しょう", dropAfterMora: 1 },
  "jp:u:kj:14": { reading: "がく", dropAfterMora: 1 },
  // Anime Lexicon (12)
  "jp:u:an:1": { reading: "だいじょうぶ", dropAfterMora: 3 },
  "jp:u:an:2": { reading: "なかま", dropAfterMora: 3 },
  "jp:u:an:3": { reading: "あきらめない", dropAfterMora: 5 },
  "jp:u:an:4": { reading: "さいきょう", dropAfterMora: 0 },
  "jp:u:an:5": { reading: "かくご", dropAfterMora: 1 },
  "jp:u:an:6": { reading: "まかせて", dropAfterMora: 3 },
  "jp:u:an:7": { reading: "やくそく", dropAfterMora: 0 },
  "jp:u:an:8": { reading: "ほんき", dropAfterMora: 0 },
  "jp:u:an:9": { reading: "がんばれ", dropAfterMora: 3 },
  "jp:u:an:10": { reading: "おかえり", dropAfterMora: 0 },
  "jp:u:an:11": { reading: "すごい", dropAfterMora: 2 },
  "jp:u:an:12": { reading: "なるほど", dropAfterMora: 0 },
  ...ACTIONS_FEELINGS_PITCH_ENTRIES,
  ...FOOD_DRINKS_PITCH_ENTRIES,
  ...HOME_DAILY_PITCH_ENTRIES,
  ...WEATHER_NATURE_PITCH_ENTRIES,
  ...CLOTHES_SHOPPING_PITCH_ENTRIES,
  ...TRAVEL_PLACES_PITCH_ENTRIES,
  ...HEALTH_BODY_PITCH_ENTRIES,
  ...SCHOOL_WORLD_PITCH_ENTRIES,
  ...KANJI_EXTRA_PITCH_ENTRIES,
  ...WORK_SOCIETY_PITCH_ENTRIES,
  ...TECH_TOOLS_PITCH_ENTRIES,
  ...WILDLIFE_PITCH_ENTRIES,
  ...ARTS_CULTURE_EXTRA_PITCH_ENTRIES,
};

export interface PitchMinimalPair {
  id: string;
  kana: string;
  a: { kanji: string; dropAfterMora: number; ar: string; en: string };
  b: { kanji: string; dropAfterMora: number; ar: string; en: string };
}

export const JP_PITCH_MINIMAL_PAIRS: readonly PitchMinimalPair[] = [
  {
    id: "hashi",
    kana: "はし",
    a: { kanji: "箸", dropAfterMora: 1, ar: "عيدان الأكل", en: "Chopsticks" },
    b: { kanji: "橋", dropAfterMora: 2, ar: "جسر", en: "Bridge" },
  },
  {
    id: "ame",
    kana: "あめ",
    a: { kanji: "雨", dropAfterMora: 1, ar: "مطر", en: "Rain" },
    b: { kanji: "飴", dropAfterMora: 0, ar: "حلوى", en: "Candy" },
  },
  {
    id: "kami",
    kana: "かみ",
    a: { kanji: "神", dropAfterMora: 1, ar: "إله / روح", en: "Deity / spirit" },
    b: { kanji: "紙", dropAfterMora: 2, ar: "ورقة", en: "Paper" },
  },
];

export function getPitchAnalysisForItem(itemId: string): PitchAnalysis | null {
  const spec = JP_PITCH_BY_ITEM_ID[itemId];
  if (!spec) return null;
  return computePitchAnalysis(spec);
}
