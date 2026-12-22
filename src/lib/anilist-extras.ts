import { isSafeExternalUrl, stripHtmlDescription } from "./anilist-helpers";
import type { AniMedia, AniNewsItem, AniThemesResult, GlobalAniNewsItem } from "./anilist-types";

const THEME_CACHE_TTL_MS = 10 * 60 * 1000;
const THEME_MEM_CACHE = new Map<number, { expiresAt: number; data: AniThemesResult }>();
const THEME_INFLIGHT = new Map<number, Promise<AniThemesResult>>();

export async function fetchAnimeThemes(idMal?: number | null): Promise<AniThemesResult> {
  if (!idMal || !Number.isFinite(idMal) || idMal <= 0) {
    return { openings: [], endings: [] };
  }
  const malId = Math.floor(idMal);
  const now = Date.now();
  const cached = THEME_MEM_CACHE.get(malId);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }
  const pending = THEME_INFLIGHT.get(malId);
  if (pending) return pending;

  const task = (async (): Promise<AniThemesResult> => {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : undefined;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 5000) : undefined;
    try {
      const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}/themes`, {
        headers: { Accept: "application/json" },
        signal: controller?.signal,
      });
      if (!res.ok) return { openings: [], endings: [] };
      const json = (await res.json()) as {
        data?: { openings?: unknown; endings?: unknown };
      };
      const openings = Array.isArray(json.data?.openings)
        ? json
            .data!.openings.filter((v): v is string => typeof v === "string" && v.trim().length > 0)
            .slice(0, 6)
        : [];
      const endings = Array.isArray(json.data?.endings)
        ? json
            .data!.endings.filter((v): v is string => typeof v === "string" && v.trim().length > 0)
            .slice(0, 6)
        : [];
      const result: AniThemesResult = { openings, endings };
      if (openings.length > 0 || endings.length > 0) {
        THEME_MEM_CACHE.set(malId, { expiresAt: Date.now() + THEME_CACHE_TTL_MS, data: result });
      }
      return result;
    } catch {
      return { openings: [], endings: [] };
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  })();

  THEME_INFLIGHT.set(malId, task);
  try {
    return await task;
  } finally {
    THEME_INFLIGHT.delete(malId);
  }
}

const NEWS_CACHE_TTL_MS = 10 * 60 * 1000;
const NEWS_MEM_CACHE = new Map<number, { expiresAt: number; data: AniNewsItem[] }>();
const NEWS_INFLIGHT = new Map<number, Promise<AniNewsItem[]>>();

export async function fetchAnimeNews(idMal?: number | null): Promise<AniNewsItem[]> {
  if (!idMal || !Number.isFinite(idMal) || idMal <= 0) return [];
  const malId = Math.floor(idMal);
  const now = Date.now();
  const cached = NEWS_MEM_CACHE.get(malId);
  if (cached && cached.expiresAt > now) return cached.data;
  const pending = NEWS_INFLIGHT.get(malId);
  if (pending) return pending;

  const task = (async (): Promise<AniNewsItem[]> => {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : undefined;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 5000) : undefined;
    try {
      const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}/news`, {
        headers: { Accept: "application/json" },
        signal: controller?.signal,
      });
      if (!res.ok) return [];
      const json = (await res.json()) as {
        data?: {
          mal_id?: number;
          title?: string;
          url?: string;
          date?: string;
          author_username?: string;
          excerpt?: string;
        }[];
      };
      if (!Array.isArray(json.data)) return [];
      const items: AniNewsItem[] = [];
      for (const entry of json.data) {
        if (!entry?.title || !isSafeExternalUrl(entry.url)) continue;
        items.push({
          id: typeof entry.mal_id === "number" ? entry.mal_id : items.length + 1,
          title: entry.title.trim(),
          url: entry.url,
          date: entry.date ?? null,
          author: entry.author_username?.trim() || null,
          excerpt: entry.excerpt ? stripHtmlDescription(entry.excerpt).slice(0, 140) : null,
        });
        if (items.length >= 4) break;
      }
      if (items.length > 0) {
        NEWS_MEM_CACHE.set(malId, { expiresAt: Date.now() + NEWS_CACHE_TTL_MS, data: items });
      }
      return items;
    } catch {
      return [];
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  })();

  NEWS_INFLIGHT.set(malId, task);
  try {
    return await task;
  } finally {
    NEWS_INFLIGHT.delete(malId);
  }
}

let GLOBAL_NEWS_CACHE: { expiresAt: number; data: GlobalAniNewsItem[] } | null = null;

export async function fetchGlobalAnimeNews(
  sourceMedia: AniMedia[],
  limit = 6,
): Promise<GlobalAniNewsItem[]> {
  const now = Date.now();
  if (GLOBAL_NEWS_CACHE && GLOBAL_NEWS_CACHE.expiresAt > now) {
    return GLOBAL_NEWS_CACHE.data.slice(0, limit);
  }
  const candidates = sourceMedia
    .filter((m) => m.type !== "MANGA" && typeof m.idMal === "number" && m.idMal > 0)
    .slice(0, 3);
  if (candidates.length === 0) return [];

  const batches = await Promise.all(
    candidates.map(async (m) => {
      const articles = await fetchAnimeNews(m.idMal);
      const animeTitle = m.title.english || m.title.romaji;
      return articles.map<GlobalAniNewsItem>((a) => ({
        ...a,
        animeId: m.id,
        animeTitle,
        animeCover: m.coverImage?.large || "",
        media: m,
      }));
    }),
  );

  const seenUrls = new Set<string>();
  const merged: GlobalAniNewsItem[] = [];
  for (const item of batches.flat()) {
    if (seenUrls.has(item.url)) continue;
    seenUrls.add(item.url);
    merged.push(item);
  }

  merged.sort((a, b) => {
    const ta = a.date ? Date.parse(a.date) : 0;
    const tb = b.date ? Date.parse(b.date) : 0;
    return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
  });

  if (merged.length > 0) {
    GLOBAL_NEWS_CACHE = { expiresAt: Date.now() + NEWS_CACHE_TTL_MS, data: merged };
  }
  return merged.slice(0, limit);
}
