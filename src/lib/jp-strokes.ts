import { getStroke } from "perfect-freehand";
import { KANJI_EXTRA_STROKE_SPECS } from "./jp-strokes-kanjivg";

export type StrokeDeckKind = "kanji" | "hiragana" | "katakana";

export type StrokePoint = readonly [number, number];

export interface StrokeVector {
  /** SVG path in a 0..100 viewBox for crisp stroke-order playback and start markers */
  d: string;
  /** Ordered polyline keypoints in 0..100 space for ink evaluation */
  points: readonly StrokePoint[];
}

export interface StrokeGlyphSpec {
  id: string;
  deck: StrokeDeckKind;
  ch: string;
  romaji: string;
  speakText: string;
  ar: string;
  en: string;
  strokes: readonly StrokeVector[];
}

export interface StrokeEvaluation {
  scorePct: number;
  drawnCount: number;
  expectedCount: number;
  strokeCountMatch: boolean;
  feedbackKind: "empty" | "great" | "close" | "retry";
}

function sv(d: string, points: readonly StrokePoint[]): StrokeVector {
  return { d, points };
}

export const JP_STROKE_SPECS: readonly StrokeGlyphSpec[] = [
  // -------------------------------------------------------------------------
  // JLPT N5 Kanji & Radicals (All 14 items from kanji_radicals in exact JIS order)
  // -------------------------------------------------------------------------
  {
    id: "jp:u:kj:1",
    deck: "kanji",
    ch: "日",
    romaji: "nichi / hi",
    speakText: "にち",
    ar: "الشمس · اليوم",
    en: "Sun / Day",
    strokes: [
      sv("M 28 20 L 28 82", [
        [28, 20],
        [28, 50],
        [28, 82],
      ]),
      sv("M 28 20 L 72 20 L 72 82", [
        [28, 20],
        [72, 20],
        [72, 52],
        [72, 82],
      ]),
      sv("M 29 50 L 71 50", [
        [29, 50],
        [50, 50],
        [71, 50],
      ]),
      sv("M 29 80 L 71 80", [
        [29, 80],
        [50, 80],
        [71, 80],
      ]),
    ],
  },
  {
    id: "jp:u:kj:2",
    deck: "kanji",
    ch: "月",
    romaji: "getsu / tsuki",
    speakText: "つき",
    ar: "القمر · الشهر",
    en: "Moon / Month",
    strokes: [
      sv("M 32 18 L 32 54 Q 32 74 20 86", [
        [32, 18],
        [32, 54],
        [20, 86],
      ]),
      sv("M 32 18 L 70 18 L 70 84 L 61 78", [
        [32, 18],
        [70, 18],
        [70, 54],
        [70, 84],
      ]),
      sv("M 33 42 L 69 42", [
        [33, 42],
        [69, 42],
      ]),
      sv("M 32 62 L 69 62", [
        [32, 62],
        [69, 62],
      ]),
    ],
  },
  {
    id: "jp:u:kj:3",
    deck: "kanji",
    ch: "火",
    romaji: "ka / hi",
    speakText: "ひ",
    ar: "النار",
    en: "Fire",
    strokes: [
      sv("M 24 36 Q 28 48 31 56", [
        [24, 36],
        [31, 56],
      ]),
      sv("M 77 32 Q 68 46 60 54", [
        [77, 32],
        [60, 54],
      ]),
      sv("M 50 16 L 50 48 Q 48 72 20 86", [
        [50, 16],
        [50, 48],
        [36, 70],
        [20, 86],
      ]),
      sv("M 50 50 Q 64 70 84 85", [
        [50, 50],
        [66, 68],
        [84, 85],
      ]),
    ],
  },
  {
    id: "jp:u:kj:4",
    deck: "kanji",
    ch: "水",
    romaji: "sui / mizu",
    speakText: "みず",
    ar: "الماء",
    en: "Water",
    strokes: [
      sv("M 50 14 L 50 86 L 41 78", [
        [50, 14],
        [50, 52],
        [50, 86],
      ]),
      sv("M 18 42 L 38 42 Q 30 62 16 76", [
        [18, 42],
        [38, 42],
        [16, 76],
      ]),
      sv("M 78 28 Q 66 42 54 50", [
        [78, 28],
        [54, 50],
      ]),
      sv("M 51 46 Q 64 66 86 80", [
        [51, 46],
        [68, 64],
        [86, 80],
      ]),
    ],
  },
  {
    id: "jp:u:kj:5",
    deck: "kanji",
    ch: "木",
    romaji: "moku / ki",
    speakText: "き",
    ar: "الشجرة · الخشب",
    en: "Tree / Wood",
    strokes: [
      sv("M 18 38 L 82 38", [
        [18, 38],
        [50, 38],
        [82, 38],
      ]),
      sv("M 50 14 L 50 88", [
        [50, 14],
        [50, 50],
        [50, 88],
      ]),
      sv("M 49 38 Q 34 62 16 78", [
        [49, 38],
        [33, 60],
        [16, 78],
      ]),
      sv("M 51 38 Q 66 62 84 78", [
        [51, 38],
        [67, 60],
        [84, 78],
      ]),
    ],
  },
  {
    id: "jp:u:kj:6",
    deck: "kanji",
    ch: "金",
    romaji: "kin / kane",
    speakText: "かね",
    ar: "الذهب · المال",
    en: "Gold / Money",
    strokes: [
      sv("M 50 14 Q 34 32 16 45", [
        [50, 14],
        [33, 30],
        [16, 45],
      ]),
      sv("M 50 14 Q 66 32 84 45", [
        [50, 14],
        [67, 30],
        [84, 45],
      ]),
      sv("M 32 46 L 68 46", [
        [32, 46],
        [68, 46],
      ]),
      sv("M 26 62 L 74 62", [
        [26, 62],
        [74, 62],
      ]),
      sv("M 50 46 L 50 82", [
        [50, 46],
        [50, 82],
      ]),
      sv("M 30 68 L 36 78", [
        [30, 68],
        [36, 78],
      ]),
      sv("M 70 68 L 62 78", [
        [70, 68],
        [62, 78],
      ]),
      sv("M 18 84 L 82 84", [
        [18, 84],
        [50, 84],
        [82, 84],
      ]),
    ],
  },
  {
    id: "jp:u:kj:7",
    deck: "kanji",
    ch: "土",
    romaji: "do / tsuchi",
    speakText: "つち",
    ar: "التراب · الأرض",
    en: "Earth / Soil",
    strokes: [
      sv("M 24 46 L 76 46", [
        [24, 46],
        [50, 46],
        [76, 46],
      ]),
      sv("M 50 16 L 50 82", [
        [50, 16],
        [50, 50],
        [50, 82],
      ]),
      sv("M 16 82 L 84 82", [
        [16, 82],
        [50, 82],
        [84, 82],
      ]),
    ],
  },
  {
    id: "jp:u:kj:8",
    deck: "kanji",
    ch: "人",
    romaji: "jin / hito",
    speakText: "ひと",
    ar: "الإنسان",
    en: "Person",
    strokes: [
      sv("M 50 16 Q 44 54 18 84", [
        [50, 16],
        [36, 54],
        [18, 84],
      ]),
      sv("M 44 46 Q 60 66 84 84", [
        [44, 46],
        [64, 66],
        [84, 84],
      ]),
    ],
  },
  {
    id: "jp:u:kj:9",
    deck: "kanji",
    ch: "口",
    romaji: "kō / kuchi",
    speakText: "くち",
    ar: "الفم · المدخل",
    en: "Mouth / Entrance",
    strokes: [
      sv("M 22 26 L 26 78", [
        [22, 26],
        [26, 78],
      ]),
      sv("M 22 26 L 78 26 L 74 76", [
        [22, 26],
        [78, 26],
        [74, 76],
      ]),
      sv("M 26 74 L 74 74", [
        [26, 74],
        [74, 74],
      ]),
    ],
  },
  {
    id: "jp:u:kj:10",
    deck: "kanji",
    ch: "山",
    romaji: "san / yama",
    speakText: "やま",
    ar: "الجبل",
    en: "Mountain",
    strokes: [
      sv("M 50 18 L 50 78", [
        [50, 18],
        [50, 78],
      ]),
      sv("M 22 42 L 22 78 L 78 78", [
        [22, 42],
        [22, 78],
        [78, 78],
      ]),
      sv("M 78 40 L 78 84", [
        [78, 40],
        [78, 84],
      ]),
    ],
  },
  {
    id: "jp:u:kj:11",
    deck: "kanji",
    ch: "川",
    romaji: "sen / kawa",
    speakText: "かわ",
    ar: "النهر",
    en: "River",
    strokes: [
      sv("M 28 20 L 28 54 Q 27 72 18 84", [
        [28, 20],
        [28, 54],
        [18, 84],
      ]),
      sv("M 50 24 L 50 72", [
        [50, 24],
        [50, 72],
      ]),
      sv("M 74 16 L 74 86", [
        [74, 16],
        [74, 86],
      ]),
    ],
  },
  {
    id: "jp:u:kj:12",
    deck: "kanji",
    ch: "大",
    romaji: "dai / ō",
    speakText: "だい",
    ar: "كبير",
    en: "Big",
    strokes: [
      sv("M 18 42 L 82 42", [
        [18, 42],
        [50, 42],
        [82, 42],
      ]),
      sv("M 50 16 Q 48 56 18 84", [
        [50, 16],
        [40, 56],
        [18, 84],
      ]),
      sv("M 50 44 Q 62 66 84 84", [
        [50, 44],
        [66, 66],
        [84, 84],
      ]),
    ],
  },
  {
    id: "jp:u:kj:13",
    deck: "kanji",
    ch: "小",
    romaji: "shō / chii",
    speakText: "しょう",
    ar: "صغير",
    en: "Small",
    strokes: [
      sv("M 50 16 L 50 84 L 40 76", [
        [50, 16],
        [50, 84],
      ]),
      sv("M 30 42 Q 24 60 18 72", [
        [30, 42],
        [18, 72],
      ]),
      sv("M 70 42 Q 77 58 84 72", [
        [70, 42],
        [84, 72],
      ]),
    ],
  },
  {
    id: "jp:u:kj:14",
    deck: "kanji",
    ch: "学",
    romaji: "gaku / mana",
    speakText: "がく",
    ar: "الدراسة · التعلّم",
    en: "Study / Learning",
    strokes: [
      sv("M 26 16 L 33 28", [
        [26, 16],
        [33, 28],
      ]),
      sv("M 46 14 L 51 26", [
        [46, 14],
        [51, 26],
      ]),
      sv("M 73 14 L 64 28", [
        [73, 14],
        [64, 28],
      ]),
      sv("M 20 34 L 20 46", [
        [20, 34],
        [20, 46],
      ]),
      sv("M 20 34 L 80 34 L 74 44", [
        [20, 34],
        [80, 34],
        [74, 44],
      ]),
      sv("M 32 48 L 66 48 L 52 60", [
        [32, 48],
        [66, 48],
        [52, 60],
      ]),
      sv("M 50 58 L 50 86 L 41 79", [
        [50, 58],
        [50, 86],
      ]),
      sv("M 18 68 L 82 68", [
        [18, 68],
        [50, 68],
        [82, 68],
      ]),
    ],
  },
  ...KANJI_EXTRA_STROKE_SPECS,

  // -------------------------------------------------------------------------
  // Essential Hiragana Stroke-Order Deck (あ-row + か-row + さ-row + ん)
  // -------------------------------------------------------------------------
  {
    id: "jp:h:0",
    deck: "hiragana",
    ch: "あ",
    romaji: "a",
    speakText: "あ",
    ar: "حرف هيراغانا (a)",
    en: "Hiragana (a)",
    strokes: [
      sv("M 24 32 L 74 30", [
        [24, 32],
        [74, 30],
      ]),
      sv("M 48 16 Q 44 50 48 80", [
        [48, 16],
        [45, 48],
        [48, 80],
      ]),
      sv("M 64 42 Q 46 74 28 74 Q 20 68 32 54 Q 54 40 72 56 Q 78 72 56 82", [
        [64, 42],
        [38, 72],
        [26, 62],
        [62, 48],
        [56, 82],
      ]),
    ],
  },
  {
    id: "jp:h:1",
    deck: "hiragana",
    ch: "い",
    romaji: "i",
    speakText: "い",
    ar: "حرف هيراغانا (i)",
    en: "Hiragana (i)",
    strokes: [
      sv("M 26 26 Q 24 58 34 76 L 44 64", [
        [26, 26],
        [28, 62],
        [44, 64],
      ]),
      sv("M 68 30 Q 76 52 72 72", [
        [68, 30],
        [74, 52],
        [72, 72],
      ]),
    ],
  },
  {
    id: "jp:h:2",
    deck: "hiragana",
    ch: "う",
    romaji: "u",
    speakText: "う",
    ar: "حرف هيراغانا (u)",
    en: "Hiragana (u)",
    strokes: [
      sv("M 42 18 L 60 26", [
        [42, 18],
        [60, 26],
      ]),
      sv("M 30 44 Q 56 32 68 48 Q 72 68 40 84", [
        [30, 44],
        [62, 38],
        [66, 64],
        [40, 84],
      ]),
    ],
  },
  {
    id: "jp:h:3",
    deck: "hiragana",
    ch: "え",
    romaji: "e",
    speakText: "え",
    ar: "حرف هيراغانا (e)",
    en: "Hiragana (e)",
    strokes: [
      sv("M 40 18 L 60 24", [
        [40, 18],
        [60, 24],
      ]),
      sv("M 26 38 L 66 36 L 26 78 Q 48 56 54 74 Q 60 84 78 78", [
        [26, 38],
        [66, 36],
        [26, 78],
        [54, 74],
        [78, 78],
      ]),
    ],
  },
  {
    id: "jp:h:4",
    deck: "hiragana",
    ch: "お",
    romaji: "o",
    speakText: "お",
    ar: "حرف هيراغانا (o)",
    en: "Hiragana (o)",
    strokes: [
      sv("M 22 34 L 54 32", [
        [22, 34],
        [54, 32],
      ]),
      sv("M 40 18 L 40 76 Q 24 80 22 66 Q 38 46 66 50 Q 78 62 60 80", [
        [40, 18],
        [40, 76],
        [22, 66],
        [66, 50],
        [60, 80],
      ]),
      sv("M 66 24 L 78 34", [
        [66, 24],
        [78, 34],
      ]),
    ],
  },
  {
    id: "jp:h:5",
    deck: "hiragana",
    ch: "か",
    romaji: "ka",
    speakText: "か",
    ar: "حرف هيراغانا (ka)",
    en: "Hiragana (ka)",
    strokes: [
      sv("M 20 40 L 54 36 Q 58 60 46 78 L 38 72", [
        [20, 40],
        [54, 36],
        [46, 78],
      ]),
      sv("M 42 20 Q 34 56 20 78", [
        [42, 20],
        [32, 54],
        [20, 78],
      ]),
      sv("M 68 34 Q 78 48 82 62", [
        [68, 34],
        [82, 62],
      ]),
    ],
  },
  {
    id: "jp:h:6",
    deck: "hiragana",
    ch: "き",
    romaji: "ki",
    speakText: "き",
    ar: "حرف هيراغانا (ki)",
    en: "Hiragana (ki)",
    strokes: [
      sv("M 26 32 L 70 28", [
        [26, 32],
        [70, 28],
      ]),
      sv("M 24 50 L 72 46", [
        [24, 50],
        [72, 46],
      ]),
      sv("M 44 18 L 58 64", [
        [44, 18],
        [58, 64],
      ]),
      sv("M 30 68 Q 38 82 68 78", [
        [30, 68],
        [44, 80],
        [68, 78],
      ]),
    ],
  },
  {
    id: "jp:h:7",
    deck: "hiragana",
    ch: "く",
    romaji: "ku",
    speakText: "く",
    ar: "حرف هيراغانا (ku)",
    en: "Hiragana (ku)",
    strokes: [
      sv("M 62 18 L 32 50 L 66 84", [
        [62, 18],
        [32, 50],
        [66, 84],
      ]),
    ],
  },
  {
    id: "jp:h:8",
    deck: "hiragana",
    ch: "け",
    romaji: "ke",
    speakText: "け",
    ar: "حرف هيراغانا (ke)",
    en: "Hiragana (ke)",
    strokes: [
      sv("M 28 22 Q 24 52 28 78 L 36 68", [
        [28, 22],
        [28, 78],
      ]),
      sv("M 46 38 L 78 36", [
        [46, 38],
        [78, 36],
      ]),
      sv("M 64 20 Q 66 60 48 82", [
        [64, 20],
        [62, 56],
        [48, 82],
      ]),
    ],
  },
  {
    id: "jp:h:9",
    deck: "hiragana",
    ch: "こ",
    romaji: "ko",
    speakText: "こ",
    ar: "حرف هيراغانا (ko)",
    en: "Hiragana (ko)",
    strokes: [
      sv("M 28 32 Q 52 30 68 38", [
        [28, 32],
        [68, 38],
      ]),
      sv("M 26 66 Q 40 78 74 74", [
        [26, 66],
        [46, 76],
        [74, 74],
      ]),
    ],
  },
  {
    id: "jp:h:11",
    deck: "hiragana",
    ch: "し",
    romaji: "shi",
    speakText: "し",
    ar: "حرف هيراغانا (shi)",
    en: "Hiragana (shi)",
    strokes: [
      sv("M 36 20 L 36 66 Q 38 82 72 68", [
        [36, 20],
        [36, 66],
        [52, 78],
        [72, 68],
      ]),
    ],
  },
  {
    id: "jp:h:45",
    deck: "hiragana",
    ch: "ん",
    romaji: "n",
    speakText: "ん",
    ar: "حرف هيراغانا (n)",
    en: "Hiragana (n)",
    strokes: [
      sv("M 54 18 Q 34 52 22 80 Q 44 50 54 60 Q 58 78 78 68", [
        [54, 18],
        [22, 80],
        [52, 56],
        [64, 76],
        [78, 68],
      ]),
    ],
  },

  // -------------------------------------------------------------------------
  // Essential Katakana Stroke-Order Deck (ア-row + カ-row + シ + ン)
  // -------------------------------------------------------------------------
  {
    id: "jp:k:0",
    deck: "katakana",
    ch: "ア",
    romaji: "a",
    speakText: "あ",
    ar: "حرف كاتاكانا (a)",
    en: "Katakana (a)",
    strokes: [
      sv("M 20 26 L 80 26 Q 68 42 54 50", [
        [20, 26],
        [80, 26],
        [54, 50],
      ]),
      sv("M 48 42 Q 46 66 26 84", [
        [48, 42],
        [40, 66],
        [26, 84],
      ]),
    ],
  },
  {
    id: "jp:k:1",
    deck: "katakana",
    ch: "イ",
    romaji: "i",
    speakText: "い",
    ar: "حرف كاتاكانا (i)",
    en: "Katakana (i)",
    strokes: [
      sv("M 70 20 Q 46 42 20 56", [
        [70, 20],
        [44, 40],
        [20, 56],
      ]),
      sv("M 54 40 L 54 84", [
        [54, 40],
        [54, 84],
      ]),
    ],
  },
  {
    id: "jp:k:2",
    deck: "katakana",
    ch: "ウ",
    romaji: "u",
    speakText: "う",
    ar: "حرف كاتاكانا (u)",
    en: "Katakana (u)",
    strokes: [
      sv("M 50 14 L 50 28", [
        [50, 14],
        [50, 28],
      ]),
      sv("M 24 30 L 24 46", [
        [24, 30],
        [24, 46],
      ]),
      sv("M 24 30 L 76 30 Q 70 62 36 84", [
        [24, 30],
        [76, 30],
        [62, 62],
        [36, 84],
      ]),
    ],
  },
  {
    id: "jp:k:3",
    deck: "katakana",
    ch: "エ",
    romaji: "e",
    speakText: "え",
    ar: "حرف كاتاكانا (e)",
    en: "Katakana (e)",
    strokes: [
      sv("M 26 28 L 74 28", [
        [26, 28],
        [74, 28],
      ]),
      sv("M 50 28 L 50 76", [
        [50, 28],
        [50, 76],
      ]),
      sv("M 18 76 L 82 76", [
        [18, 76],
        [82, 76],
      ]),
    ],
  },
  {
    id: "jp:k:4",
    deck: "katakana",
    ch: "オ",
    romaji: "o",
    speakText: "お",
    ar: "حرف كاتاكانا (o)",
    en: "Katakana (o)",
    strokes: [
      sv("M 20 36 L 80 36", [
        [20, 36],
        [80, 36],
      ]),
      sv("M 56 16 L 56 82 L 46 74", [
        [56, 16],
        [56, 82],
      ]),
      sv("M 56 38 Q 40 58 20 72", [
        [56, 38],
        [38, 56],
        [20, 72],
      ]),
    ],
  },
  {
    id: "jp:k:5",
    deck: "katakana",
    ch: "カ",
    romaji: "ka",
    speakText: "か",
    ar: "حرف كاتاكانا (ka)",
    en: "Katakana (ka)",
    strokes: [
      sv("M 22 36 L 74 36 Q 72 68 62 82 L 52 74", [
        [22, 36],
        [74, 36],
        [62, 82],
      ]),
      sv("M 48 16 Q 44 58 22 82", [
        [48, 16],
        [38, 56],
        [22, 82],
      ]),
    ],
  },
  {
    id: "jp:k:6",
    deck: "katakana",
    ch: "キ",
    romaji: "ki",
    speakText: "き",
    ar: "حرف كاتاكانا (ki)",
    en: "Katakana (ki)",
    strokes: [
      sv("M 26 34 L 74 28", [
        [26, 34],
        [74, 28],
      ]),
      sv("M 20 56 L 80 48", [
        [20, 56],
        [80, 48],
      ]),
      sv("M 44 16 L 56 84", [
        [44, 16],
        [56, 84],
      ]),
    ],
  },
  {
    id: "jp:k:7",
    deck: "katakana",
    ch: "ク",
    romaji: "ku",
    speakText: "く",
    ar: "حرف كاتاكانا (ku)",
    en: "Katakana (ku)",
    strokes: [
      sv("M 44 18 Q 34 34 22 46", [
        [44, 18],
        [22, 46],
      ]),
      sv("M 40 28 L 72 28 Q 62 62 28 84", [
        [40, 28],
        [72, 28],
        [54, 60],
        [28, 84],
      ]),
    ],
  },
  {
    id: "jp:k:8",
    deck: "katakana",
    ch: "ケ",
    romaji: "ke",
    speakText: "け",
    ar: "حرف كاتاكانا (ke)",
    en: "Katakana (ke)",
    strokes: [
      sv("M 38 18 Q 32 38 20 52", [
        [38, 18],
        [20, 52],
      ]),
      sv("M 34 36 L 78 36", [
        [34, 36],
        [78, 36],
      ]),
      sv("M 56 36 Q 52 64 32 82", [
        [56, 36],
        [48, 62],
        [32, 82],
      ]),
    ],
  },
  {
    id: "jp:k:9",
    deck: "katakana",
    ch: "コ",
    romaji: "ko",
    speakText: "こ",
    ar: "حرف كاتاكانا (ko)",
    en: "Katakana (ko)",
    strokes: [
      sv("M 26 30 L 72 30 L 72 74", [
        [26, 30],
        [72, 30],
        [72, 74],
      ]),
      sv("M 26 74 L 72 74", [
        [26, 74],
        [72, 74],
      ]),
    ],
  },
  {
    id: "jp:k:11",
    deck: "katakana",
    ch: "シ",
    romaji: "shi",
    speakText: "し",
    ar: "حرف كاتاكانا (shi)",
    en: "Katakana (shi)",
    strokes: [
      sv("M 26 24 L 38 32", [
        [26, 24],
        [38, 32],
      ]),
      sv("M 22 44 L 34 52", [
        [22, 44],
        [34, 52],
      ]),
      sv("M 28 78 Q 56 64 76 34", [
        [28, 78],
        [56, 62],
        [76, 34],
      ]),
    ],
  },
  {
    id: "jp:k:45",
    deck: "katakana",
    ch: "ン",
    romaji: "n",
    speakText: "ん",
    ar: "حرف كاتاكانا (n)",
    en: "Katakana (n)",
    strokes: [
      sv("M 26 26 L 40 38", [
        [26, 26],
        [40, 38],
      ]),
      sv("M 28 78 Q 58 64 78 32", [
        [28, 78],
        [56, 60],
        [78, 32],
      ]),
    ],
  },
];

export function getStrokeDeck(deck: StrokeDeckKind): StrokeGlyphSpec[] {
  return JP_STROKE_SPECS.filter((item) => item.deck === deck);
}

function sampleSegmentPoints(a: StrokePoint, b: StrokePoint, steps = 5): StrokePoint[] {
  const out: StrokePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

function expandPolyline(points: readonly StrokePoint[]): StrokePoint[] {
  if (points.length === 0) return [];
  if (points.length === 1) return [points[0]];
  const dense: StrokePoint[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const seg = sampleSegmentPoints(points[i], points[i + 1], 4);
    for (let j = 0; j < seg.length; j++) {
      if (i > 0 && j === 0) continue;
      dense.push(seg[j]);
    }
  }
  return dense;
}

function pointDistance(a: StrokePoint, b: StrokePoint): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  return Math.hypot(dx, dy);
}

export function evaluateDrawnStrokes(
  userStrokes: readonly (readonly StrokePoint[])[],
  spec: StrokeGlyphSpec,
): StrokeEvaluation {
  const expectedCount = spec.strokes.length;
  const nonEmptyStrokes = userStrokes.filter((stroke) => stroke.length > 0);
  const drawnCount = nonEmptyStrokes.length;

  if (drawnCount === 0) {
    return {
      scorePct: 0,
      drawnCount: 0,
      expectedCount,
      strokeCountMatch: false,
      feedbackKind: "empty",
    };
  }

  const allUserPoints = nonEmptyStrokes.flatMap((s) => expandPolyline(s));
  const targetPoints = spec.strokes.flatMap((stroke) => expandPolyline(stroke.points));

  // Recall: how much of the reference strokes were traced within tolerance
  let coveredTarget = 0;
  for (const tp of targetPoints) {
    let minDist = Infinity;
    for (const up of allUserPoints) {
      const dist = pointDistance(tp, up);
      if (dist < minDist) minDist = dist;
    }
    if (minDist <= 14) {
      coveredTarget += 1;
    } else if (minDist <= 22) {
      coveredTarget += 0.55;
    }
  }
  const recall = targetPoints.length > 0 ? coveredTarget / targetPoints.length : 0;

  // Precision: penalize stray ink drawn far outside the reference glyph
  let accurateUser = 0;
  for (const up of allUserPoints) {
    let minDist = Infinity;
    for (const tp of targetPoints) {
      const dist = pointDistance(up, tp);
      if (dist < minDist) minDist = dist;
    }
    if (minDist <= 16) {
      accurateUser += 1;
    } else if (minDist <= 24) {
      accurateUser += 0.5;
    }
  }
  const precision = allUserPoints.length > 0 ? accurateUser / allUserPoints.length : 0;

  const strokeDiff = Math.abs(drawnCount - expectedCount);
  const strokeCountMatch = strokeDiff === 0;
  const countFactor = strokeDiff === 0 ? 1 : strokeDiff === 1 ? 0.9 : 0.72;

  const rawScore = (recall * 0.55 + precision * 0.45) * countFactor * 100;
  const scorePct = Math.max(0, Math.min(100, Math.round(rawScore)));

  const feedbackKind: StrokeEvaluation["feedbackKind"] =
    scorePct >= 75 ? "great" : scorePct >= 50 ? "close" : "retry";

  return {
    scorePct,
    drawnCount,
    expectedCount,
    strokeCountMatch,
    feedbackKind,
  };
}

export function getCalligraphyStrokeOutline(
  pts: readonly StrokePoint[],
  cssSize: number,
): number[][] {
  if (pts.length === 0) return [];
  const scale = cssSize / 100;
  const scaledPoints = pts.map(([x, y]) => [x * scale, y * scale]);
  return getStroke(scaledPoints, {
    size: Math.max(8, cssSize * 0.046),
    thinning: 0.58,
    smoothing: 0.52,
    streamline: 0.5,
    easing: (t) => t,
    simulatePressure: true,
    start: {
      cap: true,
      taper: Math.max(2, cssSize * 0.012),
    },
    end: {
      cap: true,
      taper: Math.max(4, cssSize * 0.028),
    },
  });
}
