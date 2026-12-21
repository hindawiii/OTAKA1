export type JpDomainStatus = "live" | "upcoming" | "planned";

export type JpJlptLevel = "N5" | "N4" | "N3";

export type JpPartOfSpeech =
  "noun" | "verb" | "i-adj" | "na-adj" | "phrase" | "counter" | "kanji" | "pronoun";

export type JpDomainTone =
  "teal" | "coral" | "gold" | "indigo" | "emerald" | "sky" | "amber" | "rose";

export type JpDomainId =
  | "basics"
  | "actions_feelings"
  | "travel_places"
  | "kanji"
  | "arts_culture"
  | "food_drinks"
  | "home_daily"
  | "weather_nature"
  | "clothes_shopping"
  | "health_body"
  | "school_world"
  | "wildlife"
  | "work_society"
  | "tech_tools";

export type JpDomainIconKey =
  | "compass"
  | "activity"
  | "mapPin"
  | "layers"
  | "sparkles"
  | "utensils"
  | "home"
  | "cloudSun"
  | "shoppingBag"
  | "heartPulse"
  | "graduationCap"
  | "pawPrint"
  | "briefcase"
  | "cpu";

export interface JpVocabExample {
  jp: string;
  furigana?: string;
  romaji?: string;
  ar: string;
  en: string;
  speakText?: string;
}

export interface JpDomainMeta {
  id: JpDomainId;
  status: JpDomainStatus;
  level: JpJlptLevel;
  wave: string;
  tone: JpDomainTone;
  icon: JpDomainIconKey;
  jpLabel: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  plannedUnits: number;
  topicHintsAr: readonly string[];
  topicHintsEn: readonly string[];
}
