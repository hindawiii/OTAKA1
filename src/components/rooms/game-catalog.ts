import type { Locale } from "@/lib/i18n/types";

export type GameCategoryKey = "languages" | "guessing" | "logic";
export type GameCategory = "لغات" | "تخمين" | "ذكاء";
export type GameId = "g_jp" | "g_en" | "g_listen" | "g_match" | "g7" | "g10";

export type GameTagTone = "red" | "orange" | "blue" | "purple" | "cyan" | "green";

export type GameTag = { label: string; tone: GameTagTone };

export type Game = {
  id: GameId;
  cls: string;
  categoryKeys: GameCategoryKey[];
  cats: GameCategory[];
  title: string;
  desc: string;
  tags: GameTag[];
  en: {
    title: string;
    desc: string;
    cats: string[];
    tags: GameTag[];
  };
};

// Only games with an implemented player belong in the available catalog.
export const GAMES: Game[] = [
  {
    id: "g_jp",
    cls: "lang-jp",
    categoryKeys: ["languages", "logic"],
    cats: ["لغات", "ذكاء"],
    title: "ساحة اليابانية (N5)",
    desc: "3 تحديات لحفظ الهيراغانا والكاتاكانا، ترتيب جمل الأنمي، ومبارزة الجسيمات",
    tags: [
      { label: "يابانية", tone: "red" },
      { label: "3 أوضاع", tone: "orange" },
    ],
    en: {
      title: "Japanese Arena (N5)",
      desc: "3 challenges for Hiragana & Katakana recall, anime sentence building, and particle duels",
      cats: ["Languages", "Logic"],
      tags: [
        { label: "Japanese", tone: "red" },
        { label: "3 Modes", tone: "orange" },
      ],
    },
  },
  {
    id: "g_en",
    cls: "lang-en",
    categoryKeys: ["languages", "logic"],
    cats: ["لغات", "ذكاء"],
    title: "ساحة الإنجليزية (A1-A2)",
    desc: "سباق الصوتيات والمفردات، بناء الحوارات اليومية، وتحدي القواعد السريع",
    tags: [
      { label: "إنجليزية", tone: "blue" },
      { label: "3 أوضاع", tone: "purple" },
    ],
    en: {
      title: "English Arena (A1-A2)",
      desc: "Phonics & vocabulary sprint, everyday dialogue building, and fast grammar duels",
      cats: ["Languages", "Logic"],
      tags: [
        { label: "English", tone: "blue" },
        { label: "3 Modes", tone: "purple" },
      ],
    },
  },
  {
    id: "g_listen",
    cls: "listen",
    categoryKeys: ["languages", "guessing"],
    cats: ["لغات", "تخمين"],
    title: "استمع واختر",
    desc: "تحدّي الأذن اللغوية: استمع للنطق الأصلي واختر الحرف أو العبارة الصحيحة",
    tags: [
      { label: "استماع", tone: "cyan" },
      { label: "لغات", tone: "blue" },
    ],
    en: {
      title: "Listen & Pick",
      desc: "Ear training challenge: listen to native pronunciation and pick the matching word",
      cats: ["Languages", "Guessing"],
      tags: [
        { label: "Listening", tone: "cyan" },
        { label: "Languages", tone: "blue" },
      ],
    },
  },
  {
    id: "g_match",
    cls: "memory",
    categoryKeys: ["languages", "logic"],
    cats: ["لغات", "ذكاء"],
    title: "مطابقة الذاكرة الصوتية",
    desc: "اقلب البطاقات لطابق 6 مفردات يابانية أو إنجليزية بمعانيها مع النطق الفوري",
    tags: [
      { label: "ذاكرة", tone: "green" },
      { label: "نطق", tone: "cyan" },
    ],
    en: {
      title: "Audio Memory Match",
      desc: "Flip cards to pair 6 Japanese or English words with their meanings and instant audio",
      cats: ["Languages", "Logic"],
      tags: [
        { label: "Memory", tone: "green" },
        { label: "Audio", tone: "cyan" },
      ],
    },
  },
  {
    id: "g7",
    cls: "guess",
    categoryKeys: ["guessing"],
    cats: ["تخمين"],
    title: "خمن الشخصية",
    desc: "اكشف التلميحات تدريجياً لتتعرف على الشخصية من صورتها الظلية",
    tags: [
      { label: "تخمين", tone: "red" },
      { label: "أنمي", tone: "orange" },
    ],
    en: {
      title: "Guess the Character",
      desc: "Reveal progressive clues to identify the anime character from their silhouette",
      cats: ["Guessing"],
      tags: [
        { label: "Guessing", tone: "red" },
        { label: "Anime", tone: "orange" },
      ],
    },
  },
  {
    id: "g10",
    cls: "quote",
    categoryKeys: ["logic"],
    cats: ["ذكاء"],
    title: "من قال هذا؟",
    desc: "اربط الاقتباسات الشهيرة في الأنمي بالشخصية التي قالتها",
    tags: [
      { label: "ذكاء", tone: "blue" },
      { label: "اقتباسات", tone: "purple" },
    ],
    en: {
      title: "Who Said It?",
      desc: "Connect iconic anime quotes back to the characters who spoke them",
      cats: ["Logic"],
      tags: [
        { label: "Logic", tone: "blue" },
        { label: "Quotes", tone: "purple" },
      ],
    },
  },
];

export const GAME_CATEGORY_COUNT = new Set(GAMES.flatMap((game) => game.categoryKeys)).size;

export function localizeGameMeta(game: Game, locale: Locale = "ar") {
  if (locale === "en") {
    return {
      id: game.id,
      cls: game.cls,
      categoryKeys: game.categoryKeys,
      title: game.en.title,
      desc: game.en.desc,
      cats: game.en.cats,
      tags: game.en.tags,
    };
  }
  return {
    id: game.id,
    cls: game.cls,
    categoryKeys: game.categoryKeys,
    title: game.title,
    desc: game.desc,
    cats: game.cats,
    tags: game.tags,
  };
}
