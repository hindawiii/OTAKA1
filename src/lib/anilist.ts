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

export async function fetchTrendingAnime(perPage = 12): Promise<AniMedia[]> {
  const data = await query<{ Page: { media: AniMedia[] } }>(
    `query ($perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, sort: TRENDING_DESC) { ${MEDIA_FIELDS} }
      }
    }`,
    { perPage },
  );
  return data.Page.media;
}

export async function fetchAiringSchedule(perPage = 10): Promise<AniMedia[]> {
  const data = await query<{ Page: { media: AniMedia[] } }>(
    `query ($perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
      }
    }`,
    { perPage },
  );
  return data.Page.media.filter((m) => m.nextAiringEpisode);
}

export async function fetchSeasonalAnime(perPage = 12): Promise<AniMedia[]> {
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
}

export async function fetchTrendingManga(perPage = 12, genre?: string): Promise<AniMedia[]> {
  const data = await query<{ Page: { media: AniMedia[] } }>(
    `query ($perPage: Int, $genre: String) {
      Page(page: 1, perPage: $perPage) {
        media(type: MANGA, sort: TRENDING_DESC, genre: $genre) { ${MEDIA_FIELDS} }
      }
    }`,
    { perPage, genre },
  );
  return data.Page.media;
}

export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return "بثّت";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}ي ${h}س`;
  if (h > 0) return `${h}س ${m}د`;
  return `${m}د`;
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
    const data = await query<{ Character: AniCharacter | null }>(
      `query ($search: String) {
        Character(search: $search) {
          id
          name { full native }
          image { large medium }
          siteUrl
        }
      }`,
      { search },
    );
    const c = data.Character || null;
    CHAR_CACHE.set(search, c);
    return c;
  } catch {
    CHAR_CACHE.set(search, null);
    return null;
  }
}
