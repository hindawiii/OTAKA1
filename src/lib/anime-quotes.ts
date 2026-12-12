export type QuoteCategory = "all" | "philosophy" | "resolve" | "loyalty" | "sacrifice";

export type DetailedAnimeQuote = {
  id: string;
  anime: string;
  quoteAr: string;
  quoteJp?: string;
  speaker: string;
  recipient: string;
  episode: string;
  arc: string;
  category: Exclude<QuoteCategory, "all">;
  contextNote: string;
};

export const QUOTE_CATEGORIES: { id: QuoteCategory; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "philosophy", label: "فلسفة" },
  { id: "resolve", label: "عزيمة وإرادة" },
  { id: "loyalty", label: "ولاء وصداقة" },
  { id: "sacrifice", label: "تضحية" },
];

export const DETAILED_ANIME_QUOTES: DetailedAnimeQuote[] = [
  {
    id: "q-pain-cycle",
    anime: "Naruto Shippuden",
    quoteAr: "ما لم يعرف المرء طعم الألم نفسه، فلن يفهم معنى السلام الحقيقي أبداً.",
    quoteJp: "同じ痛みを知らなければ、本当の平和は理解できない",
    speaker: "باين (ناغاتو)",
    recipient: "ناروتو أوزوماكي",
    episode: "الحلقة 166",
    arc: "آرك غزو باين لكونوها",
    category: "philosophy",
    contextNote: "حوار فلسفي حول دائرة الكراهية أثناء مواجهة كونوها المدمرة.",
  },
  {
    id: "q-kakashi-team",
    anime: "Naruto",
    quoteAr: "من يخالف القواعد يُعد حثالة، لكن من يتخلى عن أصدقائه أسوأ من الحثالة.",
    quoteJp: "ルールを破る者はクズだが、仲間を大切にしない奴はそれ以上のクズだ",
    speaker: "كاكاشي هاتاكي (نقلاً عن أوبيتو)",
    recipient: "ناروتو وساسكي وساكورا",
    episode: "الحلقة 5",
    arc: "آرك اختبار الأجراس (مقدمة)",
    category: "loyalty",
    contextNote: "الدرس الأول الذي وحّد الفريق السابع وغيّر مفهوم النينجا لديهم.",
  },
  {
    id: "q-levi-no-regret",
    anime: "Attack on Titan",
    quoteAr: "اختر القرار الذي تندم عليه أقل ما يمكن؛ فلا أحد يستطيع التنبؤ بالنتيجة مسبقاً.",
    quoteJp: "自分が一番後悔しない方を選べ",
    speaker: "ليفاي أكرمان",
    recipient: "إيرين ياغر",
    episode: "الحلقة 21",
    arc: "آرك العملاقة الأنثى (الرحلة 57)",
    category: "philosophy",
    contextNote: "نصيحة ليفاي الحاسمة في غابة الأشجار العملاقة بين الثقة بالفريق أو بالذات.",
  },
  {
    id: "q-erwin-charge",
    anime: "Attack on Titan",
    quoteAr: "جنودنا لا يموتون عبثاً؛ نحن الأحياء من نعطي لحياتهم وتضحيتهم معنى.",
    quoteJp: "死んだ仲間の意味を見出すのは、生きている俺たちだ",
    speaker: "إيروين سميث",
    recipient: "فيالق الاستطلاع والمجندين الجدد",
    episode: "الحلقة 53 (الموسم 3)",
    arc: "آرك استعادة سور ماريا",
    category: "sacrifice",
    contextNote: "الخطاب الأخير لإيروين قبل الهجوم المصيري لكسر حصار العملاق الوحش.",
  },
  {
    id: "q-zoro-dream",
    anime: "One Piece",
    quoteAr: "أتراني سأخسر بعد أن وعدتُ قائدي وأعز صديقة لي؟ لن أخسر مجدداً حتى أهزمه!",
    quoteJp: "二度と敗けねぇから!! あいつに勝って大剣豪になる日まで",
    speaker: "رورونوا زورو",
    recipient: "مونكي دي لوفي (وميهوك شاهداً)",
    episode: "الحلقة 24",
    arc: "آرك باراتي",
    category: "resolve",
    contextNote: "قسم زورو الشهير وهو يرفع سيفه بعد هزيمته الأولى أمام ميهوك.",
  },
  {
    id: "q-kuma-nothing",
    anime: "One Piece",
    quoteAr: "لم يحدث أي شيء على الإطلاق.",
    quoteJp: "なにも…なかった…!!",
    speaker: "رورونوا زورو",
    recipient: "سانجي وبروك وبقية الطاقم",
    episode: "الحلقة 377",
    arc: "آرك ثريلر بارك",
    category: "sacrifice",
    contextNote: "بعد تحمّله ألم وإرهاق لوفي بالكامل في صفقة سرية مع بارثولوميو كوما.",
  },
  {
    id: "q-edward-stand",
    anime: "Fullmetal Alchemist: Brotherhood",
    quoteAr: "انهض وامضِ قدماً؛ فأنت تملك ساقين سليمتين لتقف عليهما.",
    quoteJp: "立って歩け。前へ進め。あんたには立派な足がついてるじゃないか",
    speaker: "إدوارد إلريك",
    recipient: "روز توماس",
    episode: "الحلقة 3",
    arc: "آرك مدينة ريور (بداية الرحلة)",
    category: "resolve",
    contextNote: "كلمات قاسية لكنها صادقة دفعت روز للوقوف بعد انهيار أوهامها.",
  },
  {
    id: "q-rengoku-heart",
    anime: "Demon Slayer",
    quoteAr: "أشعل قلبك في صدرك، وتجاوز حدودك مهما بدا الظلام دامساً.",
    quoteJp: "心を燃やせ",
    speaker: "كيوجورو رينغوكو",
    recipient: "تانجيرو كامادو",
    episode: "الفيلم / الحلقة 7 (آرك القطار)",
    arc: "آرك قطار اللانهاية",
    category: "resolve",
    contextNote: "وصية هاشيرا اللهب الأخيرة لرفاقه قبل شروق الفجر.",
  },
  {
    id: "q-ging-detours",
    anime: "Hunter x Hunter",
    quoteAr: "استمتع بالمنعطفات الصغيرة على الطريق؛ لأن ما تريده حقاً قد يكون أهم مما تبحث عنه.",
    quoteJp: "道草を楽しめ。大いにな。ほしいものより大切なものがきっとそっちに転がってる",
    speaker: "جينغ فريكس",
    recipient: "غون فريكس",
    episode: "الحلقة 148",
    arc: "آرك الانتخابات وشجرة العالم",
    category: "philosophy",
    contextNote: "اللقاء المنتظر فوق قمة شجرة العالم وختام الرحلة الطويلة.",
  },
  {
    id: "q-netero-gratitude",
    anime: "Hunter x Hunter",
    quoteAr: "الامتنان الحقيقي يختصر آلاف الحركات في ضربة واحدة نابعة من القلب.",
    speaker: "إسحاق نيتيرو",
    recipient: "الملك ميرويم",
    episode: "الحلقة 126",
    arc: "آرك نمل الكيميرا",
    category: "resolve",
    contextNote: "ذروة النزال الأسطوري في الصحراء بين أقصى قوة بشرية وملك النمل.",
  },
  {
    id: "q-thorfinn-enemies",
    anime: "Vinland Saga",
    quoteAr: "لا يوجد لك أعداء على الإطلاق… لا أحد يستحق أن تؤذيه.",
    quoteJp: "お前に敵などいない",
    speaker: "ثورز (وكررها ثورفين)",
    recipient: "ثورفين (في الطفولة ثم أمام كانوت)",
    episode: "الحلقة 4 (الموسم 1) والحلقة 22 (الموسم 2)",
    arc: "آرك المزرعة وبعثة السلام",
    category: "philosophy",
    contextNote: "المعنى الأعمق للمحارب الحقيقي الذي يتحرر من الانتقام.",
  },
  {
    id: "q-itachi-truth",
    anime: "Naruto Shippuden",
    quoteAr: "أياً كانت الطريق التي ستختارها منذ الآن، سأحبك دائماً.",
    quoteJp: "お前がこれからどうなろうと、おれはお前をずっと愛している",
    speaker: "إيتاتشي أوتشيها",
    recipient: "ساسكي أوتشيها",
    episode: "الحلقة 339",
    arc: "آرك حرب النينجا العظمى الرابعة",
    category: "loyalty",
    contextNote: "الوداع الأخير بعد إيقاف تقنية الإيدو تينسي وكشف الحقيقة كاملة.",
  },
];

import { OTK_PROFILE_SYNC_EVENT } from "./profile-customization";

const SAVED_QUOTES_KEY = "ogd:saved-quotes:v1";
const PINNED_QUOTE_KEY = "ogd:pinned-quote:v1";
const PINNED_QUOTES_KEY = "ogd:pinned-quotes:v2";
const DEFAULT_PINNED_QUOTE_IDS = ["q-levi-no-regret", "q-zoro-dream"];

export function loadSavedQuoteIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_QUOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function saveSavedQuoteIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_QUOTES_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

export function loadPinnedQuoteIds(): string[] {
  if (typeof window === "undefined") return DEFAULT_PINNED_QUOTE_IDS;
  try {
    const v2Raw = window.localStorage.getItem(PINNED_QUOTES_KEY);
    if (v2Raw !== null) {
      const parsed = JSON.parse(v2Raw) as unknown;
      if (Array.isArray(parsed)) {
        return Array.from(
          new Set(parsed.filter((x): x is string => typeof x === "string" && x.length > 0)),
        );
      }
    }
    const legacyRaw = window.localStorage.getItem(PINNED_QUOTE_KEY);
    if (legacyRaw === "") return [];
    if (legacyRaw) return [legacyRaw];
    return DEFAULT_PINNED_QUOTE_IDS;
  } catch {
    return DEFAULT_PINNED_QUOTE_IDS;
  }
}

export function savePinnedQuoteIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const unique = Array.from(
      new Set(ids.filter((id) => typeof id === "string" && id.trim().length > 0)),
    );
    window.localStorage.setItem(PINNED_QUOTES_KEY, JSON.stringify(unique));
    window.localStorage.setItem(PINNED_QUOTE_KEY, unique[0] ?? "");
    window.dispatchEvent(new CustomEvent(OTK_PROFILE_SYNC_EVENT));
  } catch {
    /* ignore */
  }
}

export function getPinnedQuoteObjects(): DetailedAnimeQuote[] {
  const ids = loadPinnedQuoteIds();
  const byId = new Map(DETAILED_ANIME_QUOTES.map((q) => [q.id, q]));
  return ids.map((id) => byId.get(id)).filter((q): q is DetailedAnimeQuote => Boolean(q));
}

export function loadPinnedQuoteId(): string | null {
  return loadPinnedQuoteIds()[0] ?? null;
}

export function savePinnedQuoteId(id: string | null): void {
  if (!id) {
    savePinnedQuoteIds([]);
    return;
  }
  const existing = loadPinnedQuoteIds();
  const next = existing.includes(id) ? existing : [id, ...existing];
  savePinnedQuoteIds(next);
}

export function getPinnedQuoteObject(): DetailedAnimeQuote | null {
  return getPinnedQuoteObjects()[0] ?? null;
}
