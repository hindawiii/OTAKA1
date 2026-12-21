import type { Locale } from "./i18n/types";

// AniList GraphQL API helper (free, no key required)
const ENDPOINT = "https://graphql.anilist.co";

export type AniMedia = {
  id: number;
  title: { romaji: string; english?: string | null; native?: string | null };
  coverImage: { large: string; color?: string | null };
  bannerImage?: string | null;
  averageScore?: number | null;
  episodes?: number | null;
  status?: string | null;
  format?: string | null;
  genres?: string[];
  description?: string | null;
  startDate?: { year?: number; month?: number; day?: number };
  nextAiringEpisode?: { airingAt: number; episode: number; timeUntilAiring: number } | null;
  siteUrl?: string;
};

const ANILIST_CACHE_TTL_MS = 5 * 60 * 1000;
const ANILIST_MEM_CACHE = new Map<string, { expiresAt: number; data: unknown }>();
const ANILIST_INFLIGHT = new Map<string, Promise<unknown>>();

async function query<T>(q: string, variables?: Record<string, unknown>): Promise<T> {
  const cacheKey = `${q}::${JSON.stringify(variables ?? {})}`;
  const now = Date.now();
  const memHit = ANILIST_MEM_CACHE.get(cacheKey);
  if (memHit && memHit.expiresAt > now) {
    return memHit.data as T;
  }

  if (typeof window !== "undefined") {
    try {
      const storedRaw = window.sessionStorage.getItem(
        `otk:ani:${cacheKey.length}:${cacheKey.slice(0, 64)}`,
      );
      if (storedRaw) {
        const parsed = JSON.parse(storedRaw) as { key: string; expiresAt: number; data: T };
        if (parsed.key === cacheKey && parsed.expiresAt > now) {
          ANILIST_MEM_CACHE.set(cacheKey, { expiresAt: parsed.expiresAt, data: parsed.data });
          return parsed.data;
        }
      }
    } catch {
      /* ignore sessionStorage read errors */
    }
  }

  const inflight = ANILIST_INFLIGHT.get(cacheKey);
  if (inflight) return inflight as Promise<T>;

  const req = (async () => {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query: q, variables }),
    });
    if (!res.ok) throw new Error(`AniList ${res.status}`);
    const json = await res.json();
    if (json.errors) throw new Error(json.errors[0]?.message || "AniList error");
    const data = json.data as T;
    const expiresAt = Date.now() + ANILIST_CACHE_TTL_MS;
    ANILIST_MEM_CACHE.set(cacheKey, { expiresAt, data });
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(
          `otk:ani:${cacheKey.length}:${cacheKey.slice(0, 64)}`,
          JSON.stringify({ key: cacheKey, expiresAt, data }),
        );
      } catch {
        /* ignore sessionStorage quota errors */
      }
    }
    return data;
  })();

  ANILIST_INFLIGHT.set(cacheKey, req);
  try {
    return await req;
  } finally {
    ANILIST_INFLIGHT.delete(cacheKey);
  }
}

const MEDIA_FIELDS = `
  id
  title { romaji english native }
  coverImage { large color }
  bannerImage
  averageScore
  episodes
  status
  format
  genres
  description(asHtml: false)
  startDate { year month day }
  nextAiringEpisode { airingAt episode timeUntilAiring }
  siteUrl
`;

function getLocalAnimeFallback(): AniMedia[] {
  const nowSec = Math.floor(Date.now() / 1000);
  return [
    {
      id: 154587,
      title: {
        romaji: "Sousou no Frieren",
        english: "Frieren: Beyond Journey's End",
        native: "葬送のフリーレン",
      },
      coverImage: { large: "", color: "#4ecdc4" },
      averageScore: 91,
      episodes: 28,
      status: "RELEASING",
      format: "TV",
      genres: ["Adventure", "Drama", "Fantasy"],
      nextAiringEpisode: {
        airingAt: nowSec + 172800,
        episode: 29,
        timeUntilAiring: 172800,
      },
      siteUrl: "https://anilist.co/anime/154587",
    },
    {
      id: 21,
      title: { romaji: "ONE PIECE", english: "One Piece", native: "ONE PIECE" },
      coverImage: { large: "", color: "#ff6b6b" },
      averageScore: 88,
      episodes: 1122,
      status: "RELEASING",
      format: "TV",
      genres: ["Action", "Adventure", "Fantasy"],
      nextAiringEpisode: {
        airingAt: nowSec + 259200,
        episode: 1123,
        timeUntilAiring: 259200,
      },
      siteUrl: "https://anilist.co/anime/21",
    },
    {
      id: 16498,
      title: { romaji: "Shingeki no Kyojin", english: "Attack on Titan", native: "進撃の巨人" },
      coverImage: { large: "", color: "#fbbf24" },
      averageScore: 85,
      episodes: 25,
      status: "FINISHED",
      format: "TV",
      genres: ["Action", "Drama", "Mystery"],
      siteUrl: "https://anilist.co/anime/16498",
    },
    {
      id: 5114,
      title: {
        romaji: "Hagane no Renkinjutsushi: FULLMETAL ALCHEMIST",
        english: "Fullmetal Alchemist: Brotherhood",
        native: "鋼の錬金術師 FULLMETAL ALCHEMIST",
      },
      coverImage: { large: "", color: "#a78bfa" },
      averageScore: 90,
      episodes: 64,
      status: "FINISHED",
      format: "TV",
      genres: ["Action", "Adventure", "Drama"],
      siteUrl: "https://anilist.co/anime/5114",
    },
  ];
}

const LOCAL_MANGA_FALLBACK: AniMedia[] = [
  {
    id: 30013,
    title: { romaji: "ONE PIECE", english: "One Piece", native: "ONE PIECE" },
    coverImage: { large: "", color: "#ff6b6b" },
    averageScore: 91,
    status: "RELEASING",
    format: "MANGA",
    genres: ["Action", "Adventure", "Fantasy"],
    siteUrl: "https://anilist.co/manga/30013",
  },
  {
    id: 30002,
    title: { romaji: "Berserk", english: "Berserk", native: "ベルセルク" },
    coverImage: { large: "", color: "#94a3b8" },
    averageScore: 93,
    status: "RELEASING",
    format: "MANGA",
    genres: ["Action", "Adventure", "Drama", "Fantasy"],
    siteUrl: "https://anilist.co/manga/30002",
  },
  {
    id: 105778,
    title: { romaji: "Chainsaw Man", english: "Chainsaw Man", native: "チェンソーマン" },
    coverImage: { large: "", color: "#fbbf24" },
    averageScore: 86,
    status: "RELEASING",
    format: "MANGA",
    genres: ["Action", "Comedy", "Supernatural"],
    siteUrl: "https://anilist.co/manga/105778",
  },
  {
    id: 30642,
    title: { romaji: "Vinland Saga", english: "Vinland Saga", native: "ヴィンランド・サガ" },
    coverImage: { large: "", color: "#4ecdc4" },
    averageScore: 90,
    status: "RELEASING",
    format: "MANGA",
    genres: ["Action", "Adventure", "Drama"],
    siteUrl: "https://anilist.co/manga/30642",
  },
];

export async function fetchTrendingAnime(perPage = 12): Promise<AniMedia[]> {
  try {
    const data = await query<{ Page: { media: AniMedia[] } }>(
      `query ($perPage: Int) {
        Page(page: 1, perPage: $perPage) {
          media(type: ANIME, sort: TRENDING_DESC) { ${MEDIA_FIELDS} }
        }
      }`,
      { perPage },
    );
    return data.Page.media;
  } catch {
    return getLocalAnimeFallback().slice(0, perPage);
  }
}

export async function fetchAiringSchedule(perPage = 10): Promise<AniMedia[]> {
  try {
    const data = await query<{ Page: { media: AniMedia[] } }>(
      `query ($perPage: Int) {
        Page(page: 1, perPage: $perPage) {
          media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
        }
      }`,
      { perPage },
    );
    return data.Page.media.filter((m) => m.nextAiringEpisode);
  } catch {
    return getLocalAnimeFallback()
      .filter((m) => m.nextAiringEpisode)
      .slice(0, perPage);
  }
}

export async function fetchSeasonalAnime(perPage = 12): Promise<AniMedia[]> {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const season = month <= 3 ? "WINTER" : month <= 6 ? "SPRING" : month <= 9 ? "SUMMER" : "FALL";
    const data = await query<{ Page: { media: AniMedia[] } }>(
      `query ($season: MediaSeason, $year: Int, $perPage: Int) {
        Page(page: 1, perPage: $perPage) {
          media(type: ANIME, season: $season, seasonYear: $year, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
        }
      }`,
      { season, year: now.getFullYear(), perPage },
    );
    return data.Page.media;
  } catch {
    return getLocalAnimeFallback().slice(0, perPage);
  }
}

export async function fetchTrendingManga(perPage = 12, genre?: string): Promise<AniMedia[]> {
  try {
    const data = await query<{ Page: { media: AniMedia[] } }>(
      `query ($perPage: Int, $genre: String) {
        Page(page: 1, perPage: $perPage) {
          media(type: MANGA, sort: TRENDING_DESC, genre: $genre) { ${MEDIA_FIELDS} }
        }
      }`,
      { perPage, genre },
    );
    return data.Page.media;
  } catch {
    const list = genre
      ? LOCAL_MANGA_FALLBACK.filter((m) => m.genres?.includes(genre))
      : LOCAL_MANGA_FALLBACK;
    return (list.length ? list : LOCAL_MANGA_FALLBACK).slice(0, perPage);
  }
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

export type AniCharacter = {
  id: number;
  name: { full: string; native?: string | null };
  image: { large: string; medium?: string | null };
  siteUrl?: string;
};

const CHAR_CACHE = new Map<string, AniCharacter | null>();

export async function fetchCharacterByName(search: string): Promise<AniCharacter | null> {
  if (CHAR_CACHE.has(search)) return CHAR_CACHE.get(search) ?? null;
  try {
    // Use Page.characters instead of singular Character(search:) because AniList returns HTTP 404 on unmatched singular queries
    const data = await query<{ Page: { characters: AniCharacter[] } }>(
      `query ($search: String) {
        Page(page: 1, perPage: 1) {
          characters(search: $search, sort: FAVOURITES_DESC) {
            id
            name { full native }
            image { large medium }
            siteUrl
          }
        }
      }`,
      { search },
    );
    const c = data.Page?.characters?.[0] || null;
    CHAR_CACHE.set(search, c);
    return c;
  } catch {
    CHAR_CACHE.set(search, null);
    return null;
  }
}
