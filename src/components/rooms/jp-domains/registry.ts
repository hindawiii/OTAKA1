import type { Locale } from "@/lib/i18n/types";
import type { JpDomainId, JpDomainMeta, JpDomainStatus, JpJlptLevel } from "./types";

/**
 * Single source of truth for the Japanese curriculum roadmap (14 thematic pillars).
 * - `live`: populated, QA-verified domains that contribute to progress, SRS, and games.
 * - `upcoming`: locked Wave 1–2 N5 domains shown only in the calm Roadmap Preview drawer.
 * - `planned`: locked Wave 4 N4+ domains reserved cleanly without polluting progress math.
 */
export const JP_DOMAINS: readonly JpDomainMeta[] = [
  {
    id: "basics",
    status: "live",
    level: "N5",
    wave: "0",
    tone: "teal",
    icon: "compass",
    jpLabel: "言語の基本",
    titleAr: "الأساسيات واللغة اليومية",
    titleEn: "Language Basics",
    descAr: "التحيات، الضمائر، الأرقام، الألوان، الوقت، الأيام والعائلة",
    descEn: "Greetings, pronouns, numbers, colors, time, days, and family",
    plannedUnits: 7,
    topicHintsAr: ["التحيات", "الضمائر", "الأرقام", "الألوان", "الوقت والفصول", "العائلة"],
    topicHintsEn: ["Greetings", "Pronouns", "Numbers", "Colors", "Time & Seasons", "Family"],
  },
  {
    id: "actions_feelings",
    status: "live",
    level: "N5",
    wave: "1.1",
    tone: "coral",
    icon: "activity",
    jpLabel: "動詞・形容詞・感情",
    titleAr: "الأفعال والوصف والمشاعر",
    titleEn: "Verbs, Descriptions & Feelings",
    descAr: "أفعال الحركة والحياة اليومية، صفات い و な مع أضدادها، ومفردات المشاعر",
    descEn: "Core daily verbs with particles, i/na-adjectives with opposites, and emotions",
    plannedUnits: 6,
    topicHintsAr: [
      "أفعال الحركة",
      "أفعال اليوم",
      "التواصل والتفكير",
      "صفات い/な",
      "أضداد الصفات",
      "المشاعر",
    ],
    topicHintsEn: [
      "Motion Verbs",
      "Daily Actions",
      "Communication",
      "i/na-Adjectives",
      "Opposites",
      "Feelings",
    ],
  },
  {
    id: "travel_places",
    status: "live",
    level: "N5",
    wave: "2.2",
    tone: "sky",
    icon: "mapPin",
    jpLabel: "交通・場所・案内",
    titleAr: "السفر والمواصلات والأماكن",
    titleEn: "Travel, Transport & Places",
    descAr: "الأماكن والاتجاهات الأساسية، وسيتوسع بالمواصلات واللافتات اليابانية الحقيقية",
    descEn: "Core locations and directions, expanding with transit, hotels, and real signs",
    plannedUnits: 4,
    topicHintsAr: ["الأماكن والاتجاهات", "المواصلات والقطار", "اللافتات الحقيقية", "السفر والفندق"],
    topicHintsEn: ["Places & Directions", "Transit & Trains", "Real Signs", "Travel & Hotels"],
  },
  {
    id: "kanji",
    status: "live",
    level: "N5",
    wave: "3",
    tone: "indigo",
    icon: "layers",
    jpLabel: "漢字・部首",
    titleAr: "الكانجي والجذور",
    titleEn: "Kanji & Radicals",
    descAr: "رموز كانجي N5 الأساسية مع الجذور وقراءات On/Kun وتتبّع رسم الخطوط",
    descEn: "Foundational JLPT N5 kanji with radicals, On/Kun readings, and stroke canvas",
    plannedUnits: 4,
    topicHintsAr: ["جذور N5 الأولى", "كانجي الأعداد والوقت", "كانجي الطبيعة والمكان", "الأفعال"],
    topicHintsEn: ["Core N5 Radicals", "Time & Numbers", "Nature & Places", "Action Kanji"],
  },
  {
    id: "arts_culture",
    status: "live",
    level: "N5",
    wave: "5",
    tone: "gold",
    icon: "sparkles",
    jpLabel: "芸術・文化・アニメ",
    titleAr: "الفنون والثقافة والأنمي",
    titleEn: "Arts, Culture & Anime",
    descAr: "معجم الأنمي الخاص بـ OTAKA، وسيتوسع بالتقاليد والمهرجانات والأساطير اليابانية",
    descEn: "OTAKA signature anime lexicon, expanding with festivals, folklore, and music",
    plannedUnits: 4,
    topicHintsAr: ["معجم الأنمي", "المهرجانات والتقاليد", "الأساطير (Yōkai)", "الفن والموسيقى"],
    topicHintsEn: ["Anime Lexicon", "Festivals & Traditions", "Folklore & Myths", "Art & Music"],
  },
  {
    id: "food_drinks",
    status: "live",
    level: "N5",
    wave: "1.2",
    tone: "emerald",
    icon: "utensils",
    jpLabel: "食品と飲料",
    titleAr: "الطعام والمشروبات والمطعم",
    titleEn: "Food, Drinks & Dining",
    descAr: "خضروات وفواكه أساسية، أطباق يابانية شائعة، مشروبات، وعبارات الطلب والحساب",
    descEn: "Everyday produce, classic Japanese dishes, drinks, flavors, and restaurant phrases",
    plannedUnits: 4,
    topicHintsAr: ["الخضروات والفواكه", "الأطباق اليابانية", "المشروبات والنكهات", "الطلب والمطعم"],
    topicHintsEn: ["Produce", "Japanese Dishes", "Drinks & Flavors", "Ordering & Dining"],
  },
  {
    id: "home_daily",
    status: "live",
    level: "N5",
    wave: "1.3",
    tone: "amber",
    icon: "home",
    jpLabel: "住まいと生活",
    titleAr: "المنزل والروتين اليومي",
    titleEn: "Home & Daily Routine",
    descAr: "الغرف الأساسية، الأثاث والأجهزة اليومية، أدوات المطبخ، وروتين الصباح والمساء",
    descEn: "Rooms, furniture, everyday appliances, kitchenware, and morning/evening routines",
    plannedUnits: 4,
    topicHintsAr: ["الغرف والأثاث", "المطبخ والأجهزة", "التنظيف والأدوات", "الروتين اليومي"],
    topicHintsEn: ["Rooms & Furniture", "Kitchen & Appliances", "Home Care", "Daily Routine"],
  },
  {
    id: "weather_nature",
    status: "live",
    level: "N5",
    wave: "1.3",
    tone: "sky",
    icon: "cloudSun",
    jpLabel: "天気と自然",
    titleAr: "الطقس والفصول والطبيعة",
    titleEn: "Weather & Nature",
    descAr: "حالة الطقس اليومية والحرارة والمناخ، مع مفردات الطبيعة والتضاريس الأساسية",
    descEn: "Daily weather forecasts, temperatures, and foundational outdoor geography",
    plannedUnits: 3,
    topicHintsAr: ["حالة الطقس", "الحرارة والمناخ", "الجبال والبحر والطبيعة"],
    topicHintsEn: ["Daily Weather", "Temperature & Climate", "Landscapes & Nature"],
  },
  {
    id: "clothes_shopping",
    status: "live",
    level: "N5",
    wave: "2.1",
    tone: "rose",
    icon: "shoppingBag",
    jpLabel: "衣類と買い物",
    titleAr: "الملابس والتسوق",
    titleEn: "Clothes & Shopping",
    descAr: "الملابس والمقاسات، أفعال اللبس الدقيقة (着る/履く/かぶる)، والأسعار والسوبرماركت",
    descEn: "Clothing, sizes, Japanese wearing verbs, supermarket items, and price counters",
    plannedUnits: 3,
    topicHintsAr: ["الملابس وأفعال اللبس", "المتجر والسوبرماركت", "الأسعار والعدّادات"],
    topicHintsEn: ["Clothes & Wearing Verbs", "Supermarket & Shops", "Prices & Counters"],
  },
  {
    id: "health_body",
    status: "live",
    level: "N5",
    wave: "2.3",
    tone: "coral",
    icon: "heartPulse",
    jpLabel: "健康と体",
    titleAr: "الصحة والجسم",
    titleEn: "Health & Body",
    descAr: "أعضاء الجسم المرتبطة بالتعابير اليومية، الأعراض الشائعة، وزيارة العيادة والصيدلية",
    descEn: "Body parts with idiomatic phrases, common symptoms, clinic visits, and pharmacy",
    plannedUnits: 3,
    topicHintsAr: ["أعضاء الجسم وتعابيرها", "الأعراض والشعور بالألم", "المستشفى والصيدلية"],
    topicHintsEn: ["Body & Idioms", "Symptoms", "Clinic & Pharmacy"],
  },
  {
    id: "school_world",
    status: "live",
    level: "N5",
    wave: "2.3",
    tone: "indigo",
    icon: "graduationCap",
    jpLabel: "学校と世界",
    titleAr: "المدرسة والدراسة والبلدان",
    titleEn: "School, Study & World",
    descAr: "الحياة المدرسية اليابانية (先輩/後輩/部活)، المواد الدراسية، والدول واللغات",
    descEn: "Japanese school life (senpai/kōhai/clubs), subjects, countries, and languages",
    plannedUnits: 3,
    topicHintsAr: ["الحياة المدرسية والأنمي", "المواد الدراسية", "الدول واللغات"],
    topicHintsEn: ["School Life", "Subjects", "Countries & Languages"],
  },
  {
    id: "wildlife",
    status: "live",
    level: "N4",
    wave: "4.3",
    tone: "emerald",
    icon: "pawPrint",
    jpLabel: "動物と植物",
    titleAr: "الحيوانات والنباتات",
    titleEn: "Animals & Plants",
    descAr: "الحيوانات الأليفة والبرية والبحرية والطيور والنباتات الشائعة بمستوى متدرّج",
    descEn: "Pets, wildlife, marine life, birds, and common plants without beginner overload",
    plannedUnits: 3,
    topicHintsAr: ["الحيوانات الأليفة والشائعة", "البرية والبحرية", "النباتات والأزهار"],
    topicHintsEn: ["Pets & Common", "Wildlife & Sea Life", "Plants & Flowers"],
  },
  {
    id: "work_society",
    status: "live",
    level: "N4",
    wave: "4.1",
    tone: "amber",
    icon: "briefcase",
    jpLabel: "仕事と社会",
    titleAr: "العمل والمجتمع والرياضة",
    titleEn: "Work, Society & Sports",
    descAr: "المهن الأساسية، بيئة المكتب والاجتماعات، الرياضة والهوايات، ومصطلحات المجتمع",
    descEn: "Core professions, office dialogue, sports, hobbies, and everyday society terms",
    plannedUnits: 4,
    topicHintsAr: ["المهن والوظائف", "المكتب والعمل", "الرياضة والهوايات", "المجتمع"],
    topicHintsEn: ["Professions", "Office & Meetings", "Sports & Hobbies", "Society"],
  },
  {
    id: "tech_tools",
    status: "live",
    level: "N4",
    wave: "4.2",
    tone: "teal",
    icon: "cpu",
    jpLabel: "技術と道具",
    titleAr: "التقنية والأدوات والسيارة",
    titleEn: "Technology, Tools & Auto",
    descAr: "الأجهزة الذكية والإنترنت اليومي، الأدوات الأساسية، ومفردات السيارة والصيانة",
    descEn: "Smartphones, internet essentials, everyday tools, materials, and car basics",
    plannedUnits: 3,
    topicHintsAr: ["الأجهزة والإنترنت", "الأدوات والمواد", "السيارة والتنقل"],
    topicHintsEn: ["Devices & Internet", "Tools & Materials", "Cars & Maintenance"],
  },
] as const;

export function getJpDomainById(domainId: JpDomainId): JpDomainMeta | undefined {
  return JP_DOMAINS.find((d) => d.id === domainId);
}

export function getJpDomainsByStatus(status: JpDomainStatus): JpDomainMeta[] {
  return JP_DOMAINS.filter((d) => d.status === status);
}

export function getJpDomainsByLevel(level: JpJlptLevel): JpDomainMeta[] {
  return JP_DOMAINS.filter((d) => d.level === level);
}

export function getJpDomainText(
  domain: JpDomainMeta,
  locale: Locale,
): { title: string; desc: string; topicHints: readonly string[] } {
  return locale === "en"
    ? { title: domain.titleEn, desc: domain.descEn, topicHints: domain.topicHintsEn }
    : { title: domain.titleAr, desc: domain.descAr, topicHints: domain.topicHintsAr };
}

export function getJpDomainIdForUnit(unit: {
  id: string;
  phase: "basics" | "n5" | "kanji" | "anime";
  domainId?: JpDomainId;
}): JpDomainId {
  if (unit.domainId) return unit.domainId;
  if (unit.id === "places_n5") return "travel_places";
  if (unit.phase === "n5") return "actions_feelings";
  if (unit.phase === "kanji") return "kanji";
  if (unit.phase === "anime") return "arts_culture";
  return "basics";
}

export function getUnitsForDomain<
  T extends { id: string; phase: "basics" | "n5" | "kanji" | "anime"; domainId?: JpDomainId },
>(units: readonly T[], domainId: JpDomainId): T[] {
  return units.filter((u) => getJpDomainIdForUnit(u) === domainId);
}

export function canUnlockDomain<
  T extends {
    id: string;
    phase: "basics" | "n5" | "kanji" | "anime";
    domainId?: JpDomainId;
    items: readonly unknown[];
  },
>(domain: JpDomainMeta, units: readonly T[]): boolean {
  if (domain.status !== "live") return false;
  const domainUnits = getUnitsForDomain(units, domain.id);
  return domainUnits.length > 0 && domainUnits.every((u) => u.items.length > 0);
}

export const JP_DOMAIN_STATS = {
  total: JP_DOMAINS.length,
  live: JP_DOMAINS.filter((d) => d.status === "live").length,
  upcoming: JP_DOMAINS.filter((d) => d.status === "upcoming").length,
  planned: JP_DOMAINS.filter((d) => d.status === "planned").length,
} as const;
