export type GameCategory = "لغات" | "تخمين" | "ذكاء";
export type GameId = "g_jp" | "g_en" | "g_listen" | "g_match" | "g7" | "g10";

export type GameTagTone = "red" | "orange" | "blue" | "purple" | "cyan" | "green";

type Game = {
  id: GameId;
  title: string;
  desc: string;
  cls: string;
  cats: GameCategory[];
  tags: { label: string; tone: GameTagTone }[];
};

// Only games with an implemented player belong in the available catalog.
export const GAMES: Game[] = [
  {
    id: "g_jp",
    title: "ساحة اليابانية (N5)",
    desc: "3 تحديات لحفظ الهيراغانا والكاتاكانا، ترتيب جمل الأنمي، ومبارزة الجسيمات",
    cls: "lang-jp",
    cats: ["لغات", "ذكاء"],
    tags: [
      { label: "يابانية", tone: "red" },
      { label: "3 أوضاع", tone: "orange" },
    ],
  },
  {
    id: "g_en",
    title: "ساحة الإنجليزية (A1-A2)",
    desc: "سباق الصوتيات والمفردات، بناء الحوارات اليومية، وتحدي القواعد السريع",
    cls: "lang-en",
    cats: ["لغات", "ذكاء"],
    tags: [
      { label: "إنجليزية", tone: "blue" },
      { label: "3 أوضاع", tone: "purple" },
    ],
  },
  {
    id: "g_listen",
    title: "استمع واختر",
    desc: "تحدّي الأذن اللغوية: استمع للنطق الأصلي واختر الحرف أو العبارة الصحيحة",
    cls: "listen",
    cats: ["لغات", "تخمين"],
    tags: [
      { label: "استماع", tone: "cyan" },
      { label: "لغات", tone: "blue" },
    ],
  },
  {
    id: "g_match",
    title: "مطابقة الذاكرة الصوتية",
    desc: "اقلب البطاقات لطابق 6 مفردات يابانية أو إنجليزية بمعانيها مع النطق الفوري",
    cls: "memory",
    cats: ["لغات", "ذكاء"],
    tags: [
      { label: "ذاكرة", tone: "green" },
      { label: "نطق", tone: "cyan" },
    ],
  },
  {
    id: "g7",
    title: "خمن الشخصية",
    desc: "اكشف التلميحات تدريجياً لتتعرف على الشخصية من صورتها الظلية",
    cls: "guess",
    cats: ["تخمين"],
    tags: [
      { label: "تخمين", tone: "red" },
      { label: "أنمي", tone: "orange" },
    ],
  },
  {
    id: "g10",
    title: "من قال هذا؟",
    desc: "اربط الاقتباسات الشهيرة في الأنمي بالشخصية التي قالتها",
    cls: "quote",
    cats: ["ذكاء"],
    tags: [
      { label: "ذكاء", tone: "blue" },
      { label: "اقتباسات", tone: "purple" },
    ],
  },
];

export const GAME_CATEGORY_COUNT = new Set(GAMES.flatMap((game) => game.cats)).size;
