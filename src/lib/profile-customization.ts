import type { CSSProperties } from "react";

export type SocialStatusId = "online" | "watching" | "challenging" | "studying" | "busy";

export const SOCIAL_STATUS_OPTIONS: {
  id: SocialStatusId;
  label: string;
  labelEn: string;
  color: string;
}[] = [
  { id: "online", label: "متصل الآن", labelEn: "Online now", color: "#22C55E" },
  { id: "watching", label: "أشاهد أنمي", labelEn: "Watching anime", color: "#4ECDC4" },
  { id: "challenging", label: "في تحدّي الساحة", labelEn: "In Arena challenge", color: "#FBBF24" },
  { id: "studying", label: "أدرس اليابانية", labelEn: "Studying Japanese", color: "#A78BFA" },
  { id: "busy", label: "مشغول حالياً", labelEn: "Busy right now", color: "#94A3B8" },
];

export function getLocalizedSocialStatusLabel(id: SocialStatusId, locale: "ar" | "en"): string {
  const item = SOCIAL_STATUS_OPTIONS.find((s) => s.id === id) ?? SOCIAL_STATUS_OPTIONS[0];
  return locale === "en" ? item.labelEn : item.label;
}

export type CoverMode = "single" | "dual" | "auto";

export type MediaFocalCrop = {
  x: number;
  y: number;
  zoom: number;
};

export const DEFAULT_MEDIA_FOCAL: MediaFocalCrop = {
  x: 50,
  y: 50,
  zoom: 1,
};

export const MAX_MEDIA_ZOOM = 2.6;

export function normalizeMediaFocal(raw?: Partial<MediaFocalCrop> | null): MediaFocalCrop {
  const x =
    typeof raw?.x === "number" && Number.isFinite(raw.x)
      ? Math.min(100, Math.max(0, Math.round(raw.x * 10) / 10))
      : DEFAULT_MEDIA_FOCAL.x;
  const y =
    typeof raw?.y === "number" && Number.isFinite(raw.y)
      ? Math.min(100, Math.max(0, Math.round(raw.y * 10) / 10))
      : DEFAULT_MEDIA_FOCAL.y;
  const zoom =
    typeof raw?.zoom === "number" && Number.isFinite(raw.zoom)
      ? Math.min(MAX_MEDIA_ZOOM, Math.max(1, Math.round(raw.zoom * 100) / 100))
      : DEFAULT_MEDIA_FOCAL.zoom;
  return { x, y, zoom };
}

export function isDefaultMediaFocal(focal?: Partial<MediaFocalCrop> | null): boolean {
  const n = normalizeMediaFocal(focal);
  return (
    Math.abs(n.x - DEFAULT_MEDIA_FOCAL.x) < 0.05 &&
    Math.abs(n.y - DEFAULT_MEDIA_FOCAL.y) < 0.05 &&
    Math.abs(n.zoom - DEFAULT_MEDIA_FOCAL.zoom) < 0.01
  );
}

export function getMediaCropStyle(focal?: Partial<MediaFocalCrop> | null): CSSProperties {
  const n = normalizeMediaFocal(focal);
  return {
    objectPosition: `${n.x}% ${n.y}%`,
    transformOrigin: `${n.x}% ${n.y}%`,
    transform: n.zoom > 1.005 ? `scale(${n.zoom})` : undefined,
  };
}

export type ProfileMediaConfig = {
  avatarUrl: string | null;
  coverPrimary: string;
  coverSecondary: string;
  coverMode: CoverMode;
  avatarFocal?: MediaFocalCrop;
  coverPrimaryFocal?: MediaFocalCrop;
  coverSecondaryFocal?: MediaFocalCrop;
};

export type TopFavoritesState = {
  anime: string[];
  characters: string[];
  games: string[];
};

export type ProfileIdentityDetails = {
  title: string;
  languages: string;
  interests: string;
  city: string;
};

export const OTK_PROFILE_SYNC_EVENT = "otk:profile-sync";

function emitProfileSync(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OTK_PROFILE_SYNC_EVENT));
}

export function parseProfileTags(raw: string): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[·،,]/)) {
    const cleaned = part.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out;
}

export function formatProfileTags(tags: string[]): string {
  return tags
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" · ");
}

const COVER_KEY = "ogd:cover";
const COVER_SECOND_KEY = "ogd:cover-2";
const COVER_MODE_KEY = "ogd:cover-mode";
const AVATAR_KEY = "ogd:avatar";
const AVATAR_FOCAL_KEY = "ogd:avatar-focal";
const COVER_PRIMARY_FOCAL_KEY = "ogd:cover-focal-1";
const COVER_SECONDARY_FOCAL_KEY = "ogd:cover-focal-2";
const STATUS_KEY = "ogd:social-status:v1";
const TOP_FAVORITES_KEY = "ogd:top-favorites:v1";
const DISPLAY_NAME_KEY = "ogd:display-name:v1";
const IDENTITY_KEY = "ogd:profile-identity:v1";

export const DEFAULT_IDENTITY_DETAILS: ProfileIdentityDetails = {
  title: "صائد الكانجي · متابع أنمي",
  languages: "العربية · اليابانية N5 · الإنجليزية",
  interests: "الأنمي، المانجا، تعلم اليابانية، الرسم",
  city: "",
};

export const DEFAULT_IDENTITY_DETAILS_EN: ProfileIdentityDetails = {
  title: "Kanji Hunter · Anime Watcher",
  languages: "Arabic · Japanese N5 · English",
  interests: "Anime, Manga, Japanese Learning, Sketching",
  city: "",
};

export function getDefaultIdentityDetails(locale: "ar" | "en" = "ar"): ProfileIdentityDetails {
  return locale === "en" ? DEFAULT_IDENTITY_DETAILS_EN : DEFAULT_IDENTITY_DETAILS;
}

export const DEFAULT_TOP_FAVORITES: TopFavoritesState = {
  anime: ["Attack on Titan", "One Piece", "Fullmetal Alchemist"],
  characters: ["ليفاي أكرمان", "مونكي دي لوفي", "كاكاشي هاتاكي"],
  games: ["Elden Ring", "Genshin Impact", "The Legend of Zelda: Tears of the Kingdom"],
};

export const DEFAULT_TOP_FAVORITES_EN: TopFavoritesState = {
  anime: ["Attack on Titan", "One Piece", "Fullmetal Alchemist"],
  characters: ["Levi Ackerman", "Monkey D. Luffy", "Kakashi Hatake"],
  games: ["Elden Ring", "Genshin Impact", "The Legend of Zelda: Tears of the Kingdom"],
};

export function getDefaultTopFavorites(locale: "ar" | "en" = "ar"): TopFavoritesState {
  return locale === "en" ? DEFAULT_TOP_FAVORITES_EN : DEFAULT_TOP_FAVORITES;
}

export const POPULAR_ANIME_PRESETS = [
  "Attack on Titan",
  "One Piece",
  "Fullmetal Alchemist",
  "Naruto Shippuden",
  "Death Note",
  "Hunter x Hunter",
  "Demon Slayer",
  "Jujutsu Kaisen",
  "Vinland Saga",
  "Steins;Gate",
  "Frieren",
  "Chainsaw Man",
];

export const POPULAR_GAME_PRESETS = [
  "Elden Ring",
  "Genshin Impact",
  "The Legend of Zelda: Tears of the Kingdom",
  "Persona 5 Royal",
  "Final Fantasy VII Rebirth",
  "Ghost of Tsushima",
  "Sekiro",
  "Honkai: Star Rail",
  "Hollow Knight",
  "NieR: Automata",
  "Cyberpunk 2077",
  "Monster Hunter Wilds",
];

export const POPULAR_CHAR_PRESETS = [
  "ليفاي أكرمان",
  "مونكي دي لوفي",
  "كاكاشي هاتاكي",
  "إدوارد إلريك",
  "زورو",
  "غون فريكس",
  "إيتاتشي أوتشيها",
  "غوجو ساتورو",
  "فرييرين",
  "روي موستانغ",
  "تانجيرو كامادو",
  "L",
];

export const EN_CHAR_PRESETS = [
  "Levi Ackerman",
  "Monkey D. Luffy",
  "Kakashi Hatake",
  "Edward Elric",
  "Roronoa Zoro",
  "Gon Freecss",
  "Itachi Uchiha",
  "Gojo Satoru",
  "Frieren",
  "Roy Mustang",
  "Tanjiro Kamado",
  "L",
];

export function getPopularCharPresets(locale: "ar" | "en"): string[] {
  return locale === "en" ? EN_CHAR_PRESETS : POPULAR_CHAR_PRESETS;
}

const IDB_NAME = "otk_media_store_v1";
const IDB_STORE = "media_slots";
const IDB_PREFIX = "__idb__:";
export const MAX_ANIMATED_UPLOAD_BYTES = 3.5 * 1024 * 1024;
const hydratedSlotCache = new Map<string, string>();

function isIdbSentinel(val: string | null): boolean {
  return Boolean(val && val.startsWith(IDB_PREFIX));
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("indexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("idb open failed"));
  });
}

async function writeIdbSlot(slotKey: string, value: string): Promise<void> {
  const db = await openMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(value, slotKey);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("idb write failed"));
  });
}

async function readIdbSlot(slotKey: string): Promise<string | null> {
  const db = await openMediaDb();
  return await new Promise<string | null>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(slotKey);
    req.onsuccess = () => resolve(typeof req.result === "string" ? req.result : null);
    req.onerror = () => reject(req.error ?? new Error("idb read failed"));
  });
}

async function deleteIdbSlot(slotKey: string): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(slotKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    /* ignore idb cleanup errors */
  }
}

function loadFocalSlot(key: string): MediaFocalCrop {
  if (typeof window === "undefined") return DEFAULT_MEDIA_FOCAL;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return DEFAULT_MEDIA_FOCAL;
    return normalizeMediaFocal(JSON.parse(raw) as Partial<MediaFocalCrop>);
  } catch {
    return DEFAULT_MEDIA_FOCAL;
  }
}

function saveFocalSlot(key: string, focal: MediaFocalCrop | undefined, hasMedia: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (!hasMedia || isDefaultMediaFocal(focal)) {
      window.localStorage.removeItem(key);
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(normalizeMediaFocal(focal)));
  } catch {
    /* ignore storage quota limits */
  }
}

export function loadProfileMedia(): ProfileMediaConfig {
  if (typeof window === "undefined") {
    return {
      avatarUrl: null,
      coverPrimary: "",
      coverSecondary: "",
      coverMode: "single",
      avatarFocal: DEFAULT_MEDIA_FOCAL,
      coverPrimaryFocal: DEFAULT_MEDIA_FOCAL,
      coverSecondaryFocal: DEFAULT_MEDIA_FOCAL,
    };
  }
  const rawPrimary = window.localStorage.getItem(COVER_KEY) || "";
  const rawSecondary = window.localStorage.getItem(COVER_SECOND_KEY) || "";
  const rawAvatar = window.localStorage.getItem(AVATAR_KEY);

  const coverPrimary = isIdbSentinel(rawPrimary)
    ? hydratedSlotCache.get(COVER_KEY) || ""
    : rawPrimary;
  const coverSecondary = isIdbSentinel(rawSecondary)
    ? hydratedSlotCache.get(COVER_SECOND_KEY) || ""
    : rawSecondary;
  const avatarUrl = isIdbSentinel(rawAvatar)
    ? hydratedSlotCache.get(AVATAR_KEY) || null
    : rawAvatar;

  const savedMode = window.localStorage.getItem(COVER_MODE_KEY);
  let coverMode: CoverMode = "single";
  if (savedMode === "auto") coverMode = "auto";
  else if (savedMode === "dual" || (rawPrimary && rawSecondary && savedMode !== "single")) {
    coverMode = "dual";
  }

  return {
    avatarUrl,
    coverPrimary,
    coverSecondary,
    coverMode,
    avatarFocal: loadFocalSlot(AVATAR_FOCAL_KEY),
    coverPrimaryFocal: loadFocalSlot(COVER_PRIMARY_FOCAL_KEY),
    coverSecondaryFocal: loadFocalSlot(COVER_SECONDARY_FOCAL_KEY),
  };
}

export async function hydrateProfileMedia(): Promise<ProfileMediaConfig> {
  if (typeof window === "undefined") {
    return {
      avatarUrl: null,
      coverPrimary: "",
      coverSecondary: "",
      coverMode: "single",
      avatarFocal: DEFAULT_MEDIA_FOCAL,
      coverPrimaryFocal: DEFAULT_MEDIA_FOCAL,
      coverSecondaryFocal: DEFAULT_MEDIA_FOCAL,
    };
  }
  const base = loadProfileMedia();
  const rawAvatar = window.localStorage.getItem(AVATAR_KEY);
  const rawPrimary = window.localStorage.getItem(COVER_KEY) || "";
  const rawSecondary = window.localStorage.getItem(COVER_SECOND_KEY) || "";

  let changed = false;
  let avatarUrl = base.avatarUrl;
  let coverPrimary = base.coverPrimary;
  let coverSecondary = base.coverSecondary;

  try {
    if (isIdbSentinel(rawAvatar)) {
      const hydrated = await readIdbSlot(AVATAR_KEY);
      if (hydrated) {
        hydratedSlotCache.set(AVATAR_KEY, hydrated);
        avatarUrl = hydrated;
        changed = true;
      }
    }
    if (isIdbSentinel(rawPrimary)) {
      const hydrated = await readIdbSlot(COVER_KEY);
      if (hydrated) {
        hydratedSlotCache.set(COVER_KEY, hydrated);
        coverPrimary = hydrated;
        changed = true;
      }
    }
    if (isIdbSentinel(rawSecondary)) {
      const hydrated = await readIdbSlot(COVER_SECOND_KEY);
      if (hydrated) {
        hydratedSlotCache.set(COVER_SECOND_KEY, hydrated);
        coverSecondary = hydrated;
        changed = true;
      }
    }
  } catch {
    /* ignore idb unavailability */
  }

  const next = { ...base, avatarUrl, coverPrimary, coverSecondary };
  if (changed) emitProfileSync();
  return next;
}

function persistSlotWithFallback(key: string, value: string | null): void {
  if (!value) {
    hydratedSlotCache.delete(key);
    window.localStorage.removeItem(key);
    void deleteIdbSlot(key);
    return;
  }
  try {
    hydratedSlotCache.delete(key);
    window.localStorage.setItem(key, value);
    void deleteIdbSlot(key);
  } catch {
    // QuotaExceededError on large animated GIFs -> offload payload to IndexedDB
    hydratedSlotCache.set(key, value);
    window.localStorage.setItem(key, `${IDB_PREFIX}${key}`);
    void writeIdbSlot(key, value).then(() => {
      emitProfileSync();
    });
  }
}

export function saveProfileMedia(next: ProfileMediaConfig): void {
  if (typeof window === "undefined") return;
  try {
    persistSlotWithFallback(AVATAR_KEY, next.avatarUrl);
    persistSlotWithFallback(COVER_KEY, next.coverPrimary || null);
    persistSlotWithFallback(COVER_SECOND_KEY, next.coverSecondary || null);
    saveFocalSlot(AVATAR_FOCAL_KEY, next.avatarFocal, Boolean(next.avatarUrl));
    saveFocalSlot(COVER_PRIMARY_FOCAL_KEY, next.coverPrimaryFocal, Boolean(next.coverPrimary));
    saveFocalSlot(
      COVER_SECONDARY_FOCAL_KEY,
      next.coverSecondaryFocal,
      Boolean(next.coverSecondary),
    );
    window.localStorage.setItem(COVER_MODE_KEY, next.coverMode);
    emitProfileSync();
  } catch {
    /* ignore storage quota limits */
  }
}

export function validateMediaImageUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isAnimatedDataOrUrl(src?: string | null): boolean {
  if (!src) return false;
  const lower = src.toLowerCase();
  return lower.startsWith("data:image/gif") || /\.gif(?:[?#]|$)/.test(lower);
}

export function loadSocialStatus(): SocialStatusId {
  if (typeof window === "undefined") return "online";
  const raw = window.localStorage.getItem(STATUS_KEY) as SocialStatusId | null;
  return SOCIAL_STATUS_OPTIONS.some((s) => s.id === raw) ? raw! : "online";
}

export function saveSocialStatus(status: SocialStatusId): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STATUS_KEY, status);
    emitProfileSync();
  } catch {
    /* ignore */
  }
}

export function loadCustomDisplayName(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(DISPLAY_NAME_KEY) || "";
}

export function saveCustomDisplayName(name: string): void {
  if (typeof window === "undefined") return;
  try {
    const cleaned = name.trim();
    if (cleaned) window.localStorage.setItem(DISPLAY_NAME_KEY, cleaned);
    else window.localStorage.removeItem(DISPLAY_NAME_KEY);
    emitProfileSync();
  } catch {
    /* ignore */
  }
}

const BILINGUAL_IDENTITY_TOKEN_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["صائد الكانجي", "Kanji Hunter"],
  ["متابع أنمي", "Anime Watcher"],
  ["قارئ مانجا", "Manga Reader"],
  ["رسام رقمي", "Digital Artist"],
  ["متعلم يابانية", "Japanese Learner"],
  ["محلل نظريات", "Theory Crafter"],
  ["لاعب تحديات", "Arena Challenger"],
  ["مرشدة اليابانية والكانجي", "Japanese & Kanji Mentor"],
  ["محلل مانجا ون بيس", "One Piece Manga Analyst"],
  ["رسامة شخصيات أنمي", "Anime Character Illustrator"],
  ["متصدر الساحة اللغوية", "Language Arena Leader"],
  ["العربية", "Arabic"],
  ["الإنجليزية C1", "English C1"],
  ["الإنجليزية B2", "English B2"],
  ["الإنجليزية", "English"],
  ["اليابانية N5", "Japanese N5"],
  ["اليابانية N4", "Japanese N4"],
  ["اليابانية N3", "Japanese N3"],
  ["اليابانية N2", "Japanese N2"],
  ["اليابانية N1", "Japanese N1"],
  ["اليابانية", "Japanese"],
  ["الكورية", "Korean"],
  ["الفرنسية", "French"],
  ["الأنمي", "Anime"],
  ["المانجا", "Manga"],
  ["تعلم اليابانية", "Japanese Learning"],
  ["الرسم", "Sketching"],
  ["الكانجي", "Kanji"],
  ["الرسم الرقمي", "Digital Art"],
  ["الروايات المرئية", "Visual Novels"],
  ["التظليل", "Shading"],
  ["الشونين", "Shonen"],
  ["التحليل والنظريات", "Lore & Theories"],
  ["الأنمي الكلاسيكي", "Classic Anime"],
  ["تحليل المانجا", "Manga analysis"],
  ["النظريات", "Theories"],
  ["تحديات الساحة", "Arena challenges"],
  ["الموسيقى اليابانية", "J-Pop"],
  ["الألعاب", "Gaming"],
  ["نادي اليابانية", "Japanese Club"],
  ["مجلس المانجا", "Manga Council"],
  ["استوديو الرسم", "Drawing Studio"],
  ["ساحة النقاش الكبرى", "Grand Discussion Arena"],
  ["ساحة التحديات", "Challenge Arena"],
  ["الرياض", "Riyadh"],
  ["جدة", "Jeddah"],
  ["القاهرة", "Cairo"],
  ["دبي", "Dubai"],
];

const AR_TO_EN_IDENTITY_TOKEN = new Map<string, string>(
  BILINGUAL_IDENTITY_TOKEN_PAIRS.map(([ar, en]) => [ar.trim().toLowerCase(), en]),
);
const EN_TO_AR_IDENTITY_TOKEN = new Map<string, string>(
  BILINGUAL_IDENTITY_TOKEN_PAIRS.map(([ar, en]) => [en.trim().toLowerCase(), ar]),
);

export function localizeIdentityToken(token: string, locale: "ar" | "en"): string {
  const key = token.trim().toLowerCase();
  if (!key) return token.trim();
  if (locale === "en") return AR_TO_EN_IDENTITY_TOKEN.get(key) ?? token.trim();
  return EN_TO_AR_IDENTITY_TOKEN.get(key) ?? token.trim();
}

export function localizeIdentityTagsValue(raw: string, locale: "ar" | "en"): string {
  const tags = parseProfileTags(raw);
  if (tags.length === 0) return "";
  return formatProfileTags(tags.map((tag) => localizeIdentityToken(tag, locale)));
}

function resolveLocalizedDefaultField(
  storedValue: string | undefined,
  arDefault: string,
  enDefault: string,
  locale: "ar" | "en",
): string {
  if (storedValue === undefined) return locale === "en" ? enDefault : arDefault;
  if (locale === "en" && storedValue === arDefault) return enDefault;
  if (locale === "ar" && storedValue === enDefault) return arDefault;
  if (!storedValue.trim()) return "";
  return localizeIdentityTagsValue(storedValue, locale);
}

export function loadProfileIdentity(locale: "ar" | "en" = "ar"): ProfileIdentityDetails {
  const defaults = getDefaultIdentityDetails(locale);
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(IDENTITY_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<ProfileIdentityDetails>;
    return {
      title: resolveLocalizedDefaultField(
        parsed.title,
        DEFAULT_IDENTITY_DETAILS.title,
        DEFAULT_IDENTITY_DETAILS_EN.title,
        locale,
      ),
      languages: resolveLocalizedDefaultField(
        parsed.languages,
        DEFAULT_IDENTITY_DETAILS.languages,
        DEFAULT_IDENTITY_DETAILS_EN.languages,
        locale,
      ),
      interests: resolveLocalizedDefaultField(
        parsed.interests,
        DEFAULT_IDENTITY_DETAILS.interests,
        DEFAULT_IDENTITY_DETAILS_EN.interests,
        locale,
      ),
      city: resolveLocalizedDefaultField(
        parsed.city,
        DEFAULT_IDENTITY_DETAILS.city,
        DEFAULT_IDENTITY_DETAILS_EN.city,
        locale,
      ),
    };
  } catch {
    return defaults;
  }
}

export function saveProfileIdentity(next: ProfileIdentityDetails): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(IDENTITY_KEY, JSON.stringify(next));
    emitProfileSync();
  } catch {
    /* ignore */
  }
}

function sanitizeStringArray(arr: unknown, fallback: string[]): string[] {
  if (!Array.isArray(arr)) return fallback;
  const cleaned = arr
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
  return cleaned;
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, idx) => v === b[idx]);
}

function localizePresetCharacters(characters: string[], locale: "ar" | "en"): string[] {
  const from = locale === "en" ? POPULAR_CHAR_PRESETS : EN_CHAR_PRESETS;
  const to = locale === "en" ? EN_CHAR_PRESETS : POPULAR_CHAR_PRESETS;
  const lookup = new Map(from.map((name, idx) => [name.toLowerCase(), to[idx]]));
  lookup.set(locale === "en" ? "زورو" : "zoro", locale === "en" ? "Zoro" : "زورو");
  return characters.map((charName) => lookup.get(charName.trim().toLowerCase()) ?? charName);
}

export function loadTopFavorites(locale: "ar" | "en" = "ar"): TopFavoritesState {
  const defaults = getDefaultTopFavorites(locale);
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(TOP_FAVORITES_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<TopFavoritesState>;
    const hasAnime = Array.isArray(parsed?.anime);
    const hasChars = Array.isArray(parsed?.characters);
    const hasGames = Array.isArray(parsed?.games);
    if (!hasAnime && !hasChars && !hasGames) return defaults;
    const anime = hasAnime ? sanitizeStringArray(parsed.anime, defaults.anime) : defaults.anime;
    let characters = hasChars
      ? sanitizeStringArray(parsed.characters, defaults.characters)
      : defaults.characters;
    if (locale === "en" && arraysEqual(characters, DEFAULT_TOP_FAVORITES.characters)) {
      characters = DEFAULT_TOP_FAVORITES_EN.characters;
    } else if (locale === "ar" && arraysEqual(characters, DEFAULT_TOP_FAVORITES_EN.characters)) {
      characters = DEFAULT_TOP_FAVORITES.characters;
    } else {
      characters = localizePresetCharacters(characters, locale);
    }
    const games = hasGames ? sanitizeStringArray(parsed.games, defaults.games) : defaults.games;
    return { anime, characters, games };
  } catch {
    return defaults;
  }
}

export function saveTopFavorites(state: TopFavoritesState): void {
  if (typeof window === "undefined") return;
  try {
    const normalized: TopFavoritesState = {
      anime: sanitizeStringArray(state.anime, []),
      characters: sanitizeStringArray(state.characters, []),
      games: sanitizeStringArray(state.games, []),
    };
    window.localStorage.setItem(TOP_FAVORITES_KEY, JSON.stringify(normalized));
    emitProfileSync();
  } catch {
    /* ignore */
  }
}

async function isAnimatedWebpFile(file: File): Promise<boolean> {
  if (file.type !== "image/webp") return false;
  try {
    const buf = await file.slice(0, 128).arrayBuffer();
    const bytes = new Uint8Array(buf);
    const ascii = String.fromCharCode(...bytes);
    return ascii.includes("ANIM") || ascii.includes("ANMF");
  } catch {
    return false;
  }
}

export async function fileToCompressedDataUrl(file: File, maxDim = 960): Promise<string> {
  const isGif = file.type === "image/gif" || file.name.toLowerCase().endsWith(".gif");
  const isAnimWebp = await isAnimatedWebpFile(file);

  if (isGif || isAnimWebp) {
    if (file.size > MAX_ANIMATED_UPLOAD_BYTES) {
      throw new Error("ANIMATED_TOO_LARGE");
    }
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read failed"));
      reader.onload = () => resolve(String(reader.result || ""));
      reader.readAsDataURL(file);
    });
  }

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const rawUrl = String(reader.result || "");
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function computeProfileCompleteness(params: {
  hasAvatar: boolean;
  hasCover: boolean;
  hasCustomBio: boolean;
  hasPinnedQuote: boolean;
  hasTopFavorites: boolean;
  hasTracking: boolean;
  locale?: "ar" | "en";
}): { percent: number; completedSteps: number; totalSteps: number; nextHint: string } {
  const isEn = params.locale === "en";
  const checks = [
    { done: params.hasAvatar, hint: isEn ? "Add a profile avatar" : "أضف صورة شخصية" },
    { done: params.hasCover, hint: isEn ? "Choose a profile cover" : "اختر غلافاً شخصياً" },
    { done: params.hasCustomBio, hint: isEn ? "Write your personal bio" : "اكتب نبذتك الخاصة" },
    {
      done: params.hasTopFavorites,
      hint: isEn
        ? "Select your favorite anime, characters, and games"
        : "حدّد قائمة الأنمي والشخصيات والألعاب المفضلة",
    },
    {
      done: params.hasPinnedQuote,
      hint: isEn ? "Pin an anime quote to your profile" : "ثبّت مقولة أنمي في ملفك",
    },
    {
      done: params.hasTracking,
      hint: isEn ? "Add a title to your watchlist" : "أضف عملاً لقائمة المتابعة",
    },
  ];
  const completedSteps = checks.filter((c) => c.done).length;
  const percent = Math.round((completedSteps / checks.length) * 100);
  const firstPending = checks.find((c) => !c.done);
  return {
    percent,
    completedSteps,
    totalSteps: checks.length,
    nextHint: firstPending
      ? firstPending.hint
      : isEn
        ? "Your profile is complete and ready"
        : "ملفك مكتمل وجاهز بالكامل",
  };
}

export function getAdaptiveChipTier(name: string): "is-short" | "is-medium" | "is-long" {
  const len = name.trim().length;
  if (len <= 12) return "is-short";
  if (len <= 22) return "is-medium";
  return "is-long";
}
