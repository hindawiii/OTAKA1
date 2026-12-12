export type SocialStatusId = "online" | "watching" | "challenging" | "studying" | "busy";

export const SOCIAL_STATUS_OPTIONS: {
  id: SocialStatusId;
  label: string;
  color: string;
}[] = [
  { id: "online", label: "متصل الآن", color: "#22C55E" },
  { id: "watching", label: "أشاهد أنمي", color: "#4ECDC4" },
  { id: "challenging", label: "في تحدّي الساحة", color: "#FBBF24" },
  { id: "studying", label: "أدرس اليابانية", color: "#A78BFA" },
  { id: "busy", label: "مشغول حالياً", color: "#94A3B8" },
];

export type CoverMode = "single" | "dual" | "auto";

export type ProfileMediaConfig = {
  avatarUrl: string | null;
  coverPrimary: string;
  coverSecondary: string;
  coverMode: CoverMode;
};

export type TopFavoritesState = {
  anime: string[];
  characters: string[];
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

export const DEFAULT_TOP_FAVORITES: TopFavoritesState = {
  anime: ["Attack on Titan", "One Piece", "Fullmetal Alchemist"],
  characters: ["ليفاي أكرمان", "مونكي دي لوفي", "كاكاشي هاتاكي"],
};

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

export function loadProfileMedia(): ProfileMediaConfig {
  if (typeof window === "undefined") {
    return { avatarUrl: null, coverPrimary: "", coverSecondary: "", coverMode: "single" };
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
  };
}

export async function hydrateProfileMedia(): Promise<ProfileMediaConfig> {
  if (typeof window === "undefined") {
    return { avatarUrl: null, coverPrimary: "", coverSecondary: "", coverMode: "single" };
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

export function loadProfileIdentity(): ProfileIdentityDetails {
  if (typeof window === "undefined") return DEFAULT_IDENTITY_DETAILS;
  try {
    const raw = window.localStorage.getItem(IDENTITY_KEY);
    if (!raw) return DEFAULT_IDENTITY_DETAILS;
    const parsed = JSON.parse(raw) as Partial<ProfileIdentityDetails>;
    return {
      title: parsed.title ?? DEFAULT_IDENTITY_DETAILS.title,
      languages: parsed.languages ?? DEFAULT_IDENTITY_DETAILS.languages,
      interests: parsed.interests ?? DEFAULT_IDENTITY_DETAILS.interests,
      city: parsed.city ?? DEFAULT_IDENTITY_DETAILS.city,
    };
  } catch {
    return DEFAULT_IDENTITY_DETAILS;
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

export function loadTopFavorites(): TopFavoritesState {
  if (typeof window === "undefined") return DEFAULT_TOP_FAVORITES;
  try {
    const raw = window.localStorage.getItem(TOP_FAVORITES_KEY);
    if (!raw) return DEFAULT_TOP_FAVORITES;
    const parsed = JSON.parse(raw) as Partial<TopFavoritesState>;
    const hasAnime = Array.isArray(parsed?.anime);
    const hasChars = Array.isArray(parsed?.characters);
    if (!hasAnime && !hasChars) return DEFAULT_TOP_FAVORITES;
    return {
      anime: hasAnime
        ? sanitizeStringArray(parsed.anime, DEFAULT_TOP_FAVORITES.anime)
        : DEFAULT_TOP_FAVORITES.anime,
      characters: hasChars
        ? sanitizeStringArray(parsed.characters, DEFAULT_TOP_FAVORITES.characters)
        : DEFAULT_TOP_FAVORITES.characters,
    };
  } catch {
    return DEFAULT_TOP_FAVORITES;
  }
}

export function saveTopFavorites(state: TopFavoritesState): void {
  if (typeof window === "undefined") return;
  try {
    const normalized: TopFavoritesState = {
      anime: sanitizeStringArray(state.anime, []),
      characters: sanitizeStringArray(state.characters, []),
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
}): { percent: number; completedSteps: number; totalSteps: number; nextHint: string } {
  const checks = [
    { done: params.hasAvatar, hint: "أضف صورة شخصية" },
    { done: params.hasCover, hint: "اختر غلافاً شخصياً" },
    { done: params.hasCustomBio, hint: "اكتب نبذتك الخاصة" },
    { done: params.hasTopFavorites, hint: "حدّد قائمة الأنمي والشخصيات المفضلة" },
    { done: params.hasPinnedQuote, hint: "ثبّت مقولة أنمي في ملفك" },
    { done: params.hasTracking, hint: "أضف عملاً لقائمة المتابعة" },
  ];
  const completedSteps = checks.filter((c) => c.done).length;
  const percent = Math.round((completedSteps / checks.length) * 100);
  const firstPending = checks.find((c) => !c.done);
  return {
    percent,
    completedSteps,
    totalSteps: checks.length,
    nextHint: firstPending ? firstPending.hint : "ملفك مكتمل وجاهز بالكامل",
  };
}
