import type { Locale } from "./i18n/types";
import type {
  AniExternalLink,
  AniRanking,
  AniRelationEdge,
  AniTrailer,
  WatchOrderStep,
} from "./anilist-types";

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{6,20}$/;

export function isSafeExternalUrl(raw?: string | null): raw is string {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getOfficialTrailerEmbedUrl(trailer?: AniTrailer | null): string | null {
  if (!trailer?.id || !trailer.site) return null;
  if (trailer.site.toLowerCase() !== "youtube") return null;
  const cleanId = trailer.id.trim();
  if (!YOUTUBE_ID_RE.test(cleanId)) return null;
  return `https://www.youtube-nocookie.com/embed/${cleanId}?rel=0`;
}

export function getOfficialTrailerThumbnail(trailer?: AniTrailer | null): string | null {
  if (isSafeExternalUrl(trailer?.thumbnail)) return trailer.thumbnail;
  if (trailer?.site?.toLowerCase() === "youtube" && trailer.id && YOUTUBE_ID_RE.test(trailer.id)) {
    return `https://i.ytimg.com/vi/${trailer.id.trim()}/hqdefault.jpg`;
  }
  return null;
}

export function stripHtmlDescription(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function isPlaceholderMediaImage(raw?: string | null): boolean {
  if (!raw) return true;
  const lower = raw.trim().toLowerCase();
  if (!lower) return true;
  return (
    lower.includes("/default.jpg") ||
    lower.includes("/default.png") ||
    lower.includes("/default.webp") ||
    lower.endsWith("default.jpg") ||
    lower.endsWith("default.png") ||
    lower.includes("no_image") ||
    lower.includes("no-image") ||
    lower.includes("placeholder")
  );
}

export function localizeSynopsisSourceNote(text: string, locale: Locale = "ar"): string {
  if (!text) return "";
  if (locale !== "ar") return text;
  return text
    .replace(/\(\s*Source\s*:\s*([^)]+)\)/gi, (_, src: string) => `(المصدر: ${src.trim()})`)
    .replace(/\bSource\s*:\s*/gi, "المصدر: ");
}

export function getMediaOriginLabel(
  countryOfOrigin?: string | null,
  format?: string | null,
  locale: Locale = "ar",
): string | null {
  const isEn = locale === "en";
  const fmt = (format || "").toUpperCase();
  const code = (countryOfOrigin || "").toUpperCase();

  if (fmt === "NOVEL") return isEn ? "Light Novel" : "رواية خفيفة";
  if (fmt === "ONE_SHOT") return isEn ? "One-Shot" : "ون شوت";

  if (code === "KR") return isEn ? "Manhwa (KR)" : "مانهوا كورية";
  if (code === "CN" || code === "TW") return isEn ? "Manhua (CN)" : "مانهوا صينية";
  if (code === "JP") {
    if (fmt === "MANGA") return isEn ? "Manga (JP)" : "مانجا يابانية";
    return isEn ? "Japan" : "اليابان";
  }
  return format || null;
}

const GENRE_AR_MAP: Record<string, string> = {
  Action: "أكشن",
  Adventure: "مغامرات",
  Comedy: "كوميديا",
  Drama: "دراما",
  Ecchi: "إيتشي",
  Fantasy: "فانتازيا",
  Horror: "رعب",
  "Mahou Shoujo": "فتيات سحريات",
  Mecha: "ميكا",
  Music: "موسيقى",
  Mystery: "غموض",
  Psychological: "نفسي",
  Romance: "رومانسي",
  "Sci-Fi": "خيال علمي",
  "Slice of Life": "شريحة من الحياة",
  Sports: "رياضة",
  Supernatural: "خارق للطبيعة",
  Thriller: "إثارة",
};

export function localizeAnimeGenre(genre: string, locale: Locale = "ar"): string {
  if (locale !== "ar") return genre;
  return GENRE_AR_MAP[genre] || GENRE_AR_MAP[genre.trim()] || genre;
}

export function localizeAnimeGenres(genres?: string[] | null, locale: Locale = "ar"): string[] {
  if (!genres || genres.length === 0) return [];
  return genres.map((g) => localizeAnimeGenre(g, locale));
}

export function getMediaFormatLabel(format?: string | null, locale: Locale = "ar"): string | null {
  if (!format) return null;
  if (locale !== "ar") {
    return format.replace(/_/g, " ");
  }
  switch (format.toUpperCase()) {
    case "TV":
      return "مسلسل TV";
    case "TV_SHORT":
      return "حلقات قصيرة";
    case "MOVIE":
      return "فيلم";
    case "SPECIAL":
      return "حلقة خاصة";
    case "OVA":
      return "OVA";
    case "ONA":
      return "عمل شبكي ONA";
    case "MUSIC":
      return "موسيقي";
    case "MANGA":
      return "مانجا";
    case "NOVEL":
      return "رواية خفيفة";
    case "ONE_SHOT":
      return "ون شوت";
    default:
      return format;
  }
}

const PLATFORM_PRIORITY: Record<string, number> = {
  "Official Site": 1,
  Crunchyroll: 2,
  Netflix: 3,
  YouTube: 4,
  "MANGA Plus": 5,
  VIZ: 6,
  Webtoons: 7,
  Hulu: 8,
  "Amazon Prime Video": 9,
  "Disney Plus": 10,
  HIDIVE: 11,
  "Bilibili TV": 12,
  iQIYI: 13,
};

export function getPlatformDisplayName(site: string): string {
  const clean = site.trim();
  if (clean.toLowerCase() === "twitter") return "X";
  return clean;
}

export function sortOfficialLinks(links?: AniExternalLink[] | null): AniExternalLink[] {
  if (!links || links.length === 0) return [];
  const ordered = links
    .filter((link) => isSafeExternalUrl(link.url))
    .slice()
    .sort((a, b) => {
      const pa = PLATFORM_PRIORITY[a.site] ?? 99;
      const pb = PLATFORM_PRIORITY[b.site] ?? 99;
      if (pa !== pb) return pa - pb;
      return a.site.localeCompare(b.site);
    });
  const seenSites = new Set<string>();
  const deduped: AniExternalLink[] = [];
  for (const link of ordered) {
    const key = getPlatformDisplayName(link.site).toLowerCase();
    if (seenSites.has(key)) continue;
    seenSites.add(key);
    deduped.push(link);
  }
  return deduped;
}

const RELATION_PRIORITY: Record<string, number> = {
  PREQUEL: 1,
  SEQUEL: 2,
  SOURCE: 3,
  ADAPTATION: 4,
  PARENT: 5,
  ALTERNATIVE: 6,
  SIDE_STORY: 7,
  SPIN_OFF: 8,
  SUMMARY: 9,
};

export function sortRelationsByPriority(edges?: AniRelationEdge[] | null): AniRelationEdge[] {
  if (!edges || edges.length === 0) return [];
  return edges
    .filter((edge) => Boolean(edge.node?.id))
    .slice()
    .sort((a, b) => {
      const pa = RELATION_PRIORITY[(a.relationType || "").toUpperCase()] ?? 50;
      const pb = RELATION_PRIORITY[(b.relationType || "").toUpperCase()] ?? 50;
      if (pa !== pb) return pa - pb;
      return (a.id ?? 0) - (b.id ?? 0);
    });
}

export function formatStreamingEpisodeTitle(
  rawTitle?: string | null,
  fallbackIndex = 0,
  locale: Locale = "ar",
): string {
  const clean = (rawTitle || "").trim();
  if (!clean) return locale === "ar" ? `ح ${fallbackIndex + 1}` : `Ep ${fallbackIndex + 1}`;
  if (locale !== "ar") return clean;
  const match = clean.match(/^Episode\s+(\d+)(?:\s*[-:–—]\s*(.*))?$/i);
  if (!match) return clean;
  const epNum = match[1];
  const rest = match[2]?.trim();
  return rest ? `ح ${epNum} · ${rest}` : `ح ${epNum}`;
}

export function localizeRelationType(relationType?: string | null, locale: Locale = "ar"): string {
  const isEn = locale === "en";
  switch ((relationType || "").toUpperCase()) {
    case "SEQUEL":
      return isEn ? "Sequel" : "الجزء التالي";
    case "PREQUEL":
      return isEn ? "Prequel" : "الجزء السابق";
    case "ADAPTATION":
      return isEn ? "Adaptation" : "المقتبس من";
    case "SOURCE":
      return isEn ? "Source Material" : "العمل الأصلي";
    case "SIDE_STORY":
      return isEn ? "Side Story" : "قصة جانبية";
    case "PARENT":
      return isEn ? "Parent Story" : "السلسلة الأم";
    case "SPIN_OFF":
      return isEn ? "Spin-Off" : "عمل فرعي";
    case "ALTERNATIVE":
      return isEn ? "Alternative" : "نسخة بديلة";
    case "SUMMARY":
      return isEn ? "Summary" : "ملخص";
    default:
      return relationType ? relationType.replace(/_/g, " ") : isEn ? "Related" : "عمل مرتبط";
  }
}

export function localizeStaffRole(role?: string | null, locale: Locale = "ar"): string {
  if (!role) return locale === "en" ? "Staff" : "فريق العمل";
  if (locale !== "ar") return role;

  const trimmed = role.trim();
  const suffixMatch = trimmed.match(/^(.*?)\s*\((eps?\.?)\s*([^)]+)\)\s*$/i);
  const baseRole = (suffixMatch ? suffixMatch[1] : trimmed).trim();
  const rangeSuffix = suffixMatch ? ` (ح ${suffixMatch[3].trim()})` : "";
  const lower = baseRole.toLowerCase();

  let arBase = baseRole;
  if (lower.includes("original creator") || lower.includes("original story")) {
    arBase = "المؤلف الأصلي";
  } else if (lower.includes("original character design")) {
    arBase = "التصميم الأصلي للشخصيات";
  } else if (lower.includes("chief director")) {
    arBase = "المخرج العام";
  } else if (lower.includes("assistant director")) {
    arBase = "مساعد المخرج";
  } else if (lower.includes("sound director")) {
    arBase = "إخراج الصوت";
  } else if (lower.includes("art director")) {
    arBase = "الإخراج الفني";
  } else if (lower.includes("director of photography")) {
    arBase = "مدير التصوير";
  } else if (lower.includes("animation director")) {
    arBase = "إشراف التحريك";
  } else if (lower === "director" || lower.includes("series director")) {
    arBase = "المخرج";
  } else if (lower.includes("series composition")) {
    arBase = "تنسيق القصة";
  } else if (lower.includes("character design")) {
    arBase = "تصميم الشخصيات";
  } else if (lower.includes("color design")) {
    arBase = "تصميم الألوان";
  } else if (lower.includes("music")) {
    arBase = "الموسيقى التصويرية";
  } else if (lower.includes("script") || lower.includes("screenplay")) {
    arBase = "السيناريو والحوار";
  } else if (lower.includes("editing") || lower === "editor") {
    arBase = "المونتاج";
  } else if (lower.includes("storyboard")) {
    arBase = "لوحة القصة";
  } else if (lower.includes("producer")) {
    arBase = "الإنتاج";
  } else if (lower.includes("animation")) {
    arBase = "إشراف التحريك";
  }

  return `${arBase}${rangeSuffix}`;
}

export function localizeSeason(
  season?: string | null,
  year?: number | null,
  locale: Locale = "ar",
): string | null {
  if (!season && !year) return null;
  const isEn = locale === "en";
  let seasonLabel = "";
  switch ((season || "").toUpperCase()) {
    case "WINTER":
      seasonLabel = isEn ? "Winter" : "شتاء";
      break;
    case "SPRING":
      seasonLabel = isEn ? "Spring" : "ربيع";
      break;
    case "SUMMER":
      seasonLabel = isEn ? "Summer" : "صيف";
      break;
    case "FALL":
      seasonLabel = isEn ? "Fall" : "خريف";
      break;
  }
  return [seasonLabel, year].filter(Boolean).join(" ") || null;
}

export function getTopRankingLabel(rankings?: AniRanking[], locale: Locale = "ar"): string | null {
  if (!rankings || rankings.length === 0) return null;
  const topRatedAll = rankings.find((r) => r.allTime && r.type === "RATED");
  const topPopularAll = rankings.find((r) => r.allTime && r.type === "POPULAR");
  const best = topRatedAll || topPopularAll || rankings[0];
  if (!best) return null;
  if (locale === "ar") {
    const kind = best.type === "RATED" ? "الأعلى تقييماً" : "الأكثر شعبية";
    return `#${best.rank} ${kind}`;
  }
  const kind = best.type === "RATED" ? "Highest Rated" : "Most Popular";
  return `#${best.rank} ${kind}`;
}

export function getMediaStatusLabel(status?: string | null, locale: Locale = "ar"): string {
  const isEn = locale === "en";
  switch ((status || "").toUpperCase()) {
    case "RELEASING":
      return isEn ? "Releasing" : "يعرض حالياً";
    case "FINISHED":
      return isEn ? "Finished" : "مكتمل";
    case "NOT_YET_RELEASED":
      return isEn ? "Upcoming" : "قريباً";
    case "CANCELLED":
      return isEn ? "Cancelled" : "ملغى";
    case "HIATUS":
      return isEn ? "On Hiatus" : "متوقف مؤقتاً";
    default:
      return status || (isEn ? "Unknown" : "غير محدد");
  }
}

const ARABIC_ANIME_ALIASES: [string, string][] = [
  ["ون بيس", "One Piece"],
  ["ناروتو شيبودن", "Naruto Shippuden"],
  ["ناروتو", "Naruto"],
  ["هجوم العمالقه", "Attack on Titan"],
  ["فريرين", "Frieren"],
  ["سولو ليفلينج", "Solo Leveling"],
  ["سولو ليفيلينج", "Solo Leveling"],
  ["جوجوتسو كايسن", "Jujutsu Kaisen"],
  ["جوجوتسو", "Jujutsu Kaisen"],
  ["قاتل الشياطين", "Demon Slayer"],
  ["كيميتسو", "Demon Slayer"],
  ["بليتش", "Bleach"],
  ["هنتر اكس هنتر", "Hunter x Hunter"],
  ["القناص", "Hunter x Hunter"],
  ["دراجون بول", "Dragon Ball"],
  ["دراغون بول", "Dragon Ball"],
  ["مذكره الموت", "Death Note"],
  ["ديث نوت", "Death Note"],
  ["كونان", "Detective Conan"],
  ["المحقق كونان", "Detective Conan"],
  ["فول ميتال", "Fullmetal Alchemist"],
  ["بيرسيرك", "Berserk"],
  ["فينلاند ساجا", "Vinland Saga"],
  ["فينلاند", "Vinland Saga"],
  ["بوكو نو هيرو", "My Hero Academia"],
  ["اكاديميتي", "My Hero Academia"],
  ["بلاك كلوفر", "Black Clover"],
  ["هايكيو", "Haikyuu"],
  ["بلو لوك", "Blue Lock"],
  ["سباي اكس فاميلي", "Spy x Family"],
  ["تشينسو مان", "Chainsaw Man"],
  ["رجل المنشار", "Chainsaw Man"],
  ["دان دا دان", "Dandadan"],
  ["كايجو", "Kaiju No. 8"],
  ["اوشي نو كو", "Oshi no Ko"],
  ["بوكشي", "Bocchi the Rock"],
  ["موب سايكو", "Mob Psycho 100"],
  ["ون بانش مان", "One Punch Man"],
  ["رجل اللكمه الواحده", "One Punch Man"],
  ["ستاينز جيت", "Steins;Gate"],
  ["طوكيو غول", "Tokyo Ghoul"],
  ["دكتور ستون", "Dr. Stone"],
  ["طوكيو ريفنجرز", "Tokyo Revengers"],
  ["الخطايا السبع", "Seven Deadly Sins"],
  ["فايري تيل", "Fairy Tail"],
  ["جوجو", "JoJo's Bizarre Adventure"],
  ["كود جياس", "Code Geass"],
  ["ايفانجيليون", "Evangelion"],
  ["ري زيرو", "Re:Zero"],
  ["اوفرلورد", "Overlord"],
  ["سلايم", "That Time I Got Reincarnated as a Slime"],
  ["موشوكو تينسي", "Mushoku Tensei"],
  ["مذكرات الصيدلانيه", "The Apothecary Diaries"],
  ["فايوليت", "Violet Evergarden"],
  ["صوت صامت", "A Silent Voice"],
  ["اسمك", "Your Name"],
  ["فاجابوند", "Vagabond"],
  ["مونستر", "Monster"],
  ["كاجويا", "Kaguya-sama"],
  ["بونغو", "Bungo Stray Dogs"],
  ["فري! ", "Free!"],
  ["فري", "Free!"],
  ["ديمون سلاير", "Demon Slayer"],
];

function normalizeArabicQuery(input: string): string {
  return input
    .trim()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function resolveAnimeSearchAlias(raw?: string | null): string {
  const clean = (raw ?? "").trim();
  if (!clean) return "";
  // Only run Arabic lookup when query actually contains Arabic letters
  if (!/[\u0600-\u06FF]/.test(clean)) return clean;
  const norm = normalizeArabicQuery(clean);
  for (const [arKey, canonical] of ARABIC_ANIME_ALIASES) {
    const keyNorm = normalizeArabicQuery(arKey);
    if (norm === keyNorm || norm.includes(keyNorm)) {
      return canonical;
    }
  }
  return clean;
}

function normalizeThemeTitle(raw: string): string {
  return raw
    .replace(/^\s*\d+\s*:\s*/u, "")
    .replace(/^\s*#\d+\s*:\s*/u, "")
    .replace(/\s*\(eps?\.?[^)]*\)\s*$/iu, "")
    .trim();
}

export function buildThemeSearchLinks(
  rawTheme: string,
  animeTitle?: string,
): { label: string; youtubeUrl: string; spotifyUrl: string } {
  const cleanLabel = normalizeThemeTitle(rawTheme) || rawTheme.trim();
  // Strip quoted artist metadata separators only for cleaner search recall while preserving original display text
  const searchQuery = [cleanLabel, animeTitle?.trim()].filter(Boolean).join(" ").trim();
  const encoded = encodeURIComponent(searchQuery || cleanLabel);
  return {
    label: cleanLabel,
    youtubeUrl: `https://www.youtube.com/results?search_query=${encoded}`,
    spotifyUrl: `https://open.spotify.com/search/${encoded}`,
  };
}

export function buildWatchOrderChain(
  current: { id: number; title: string; format?: string | null },
  edges?: AniRelationEdge[] | null,
): WatchOrderStep[] {
  if (!edges || edges.length === 0) return [];
  const prequels: WatchOrderStep[] = [];
  const sequels: WatchOrderStep[] = [];
  const seenIds = new Set<number>([current.id]);

  for (const edge of edges) {
    const node = edge.node;
    if (!node?.id || seenIds.has(node.id)) continue;
    const rel = (edge.relationType || "").toUpperCase();
    if (rel === "PREQUEL") {
      seenIds.add(node.id);
      prequels.push({
        id: node.id,
        title: node.title.english || node.title.romaji,
        format: node.format,
        role: "prequel",
        media: node,
      });
    } else if (rel === "SEQUEL") {
      seenIds.add(node.id);
      sequels.push({
        id: node.id,
        title: node.title.english || node.title.romaji,
        format: node.format,
        role: "sequel",
        media: node,
      });
    }
  }

  if (prequels.length === 0 && sequels.length === 0) return [];
  return [
    ...prequels.slice(0, 2),
    { id: current.id, title: current.title, format: current.format, role: "current" },
    ...sequels.slice(0, 2),
  ];
}

export function formatCountdown(seconds: number, locale: Locale = "ar"): string {
  const isEn = locale === "en";
  if (seconds <= 0) return isEn ? "Aired" : "بثّت";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return isEn ? `${d}d ${h}h` : `${d}ي ${h}س`;
  if (h > 0) return isEn ? `${h}h ${m}m` : `${h}س ${m}د`;
  return isEn ? `${m}m` : `${m}د`;
}
