import { resolveAnimeSearchAlias } from "./anilist-helpers";
import type {
  AniCharacter,
  AniMedia,
  AniMediaDetail,
  AnimeExploreFormatFilter,
  AnimeExploreSortFilter,
  AnimeSeasonFilter,
  MangaCountryFilter,
} from "./anilist-types";

export * from "./anilist-types";
export * from "./anilist-helpers";
export * from "./anilist-extras";

// AniList GraphQL API helper (free, no key required)
const ENDPOINT = "https://graphql.anilist.co";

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
  idMal
  type
  title { romaji english native }
  coverImage { large color }
  bannerImage
  averageScore
  popularity
  duration
  episodes
  chapters
  volumes
  status
  format
  season
  seasonYear
  countryOfOrigin
  genres
  description(asHtml: false)
  startDate { year month day }
  nextAiringEpisode { airingAt episode timeUntilAiring }
  trailer { id site thumbnail }
  streamingEpisodes { title thumbnail url site }
  externalLinks { id url site type }
  studios(isMain: true) {
    nodes { id name isAnimationStudio }
  }
  rankings { rank type context allTime season year }
  siteUrl
`;

function getLocalAnimeFallback(): AniMedia[] {
  const nowSec = Math.floor(Date.now() / 1000);
  return [
    {
      id: 154587,
      type: "ANIME",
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
      countryOfOrigin: "JP",
      genres: ["Adventure", "Drama", "Fantasy"],
      studios: { nodes: [{ id: 11, name: "MADHOUSE", isAnimationStudio: true }] },
      nextAiringEpisode: {
        airingAt: nowSec + 172800,
        episode: 29,
        timeUntilAiring: 172800,
      },
      siteUrl: "https://anilist.co/anime/154587",
    },
    {
      id: 21,
      type: "ANIME",
      title: { romaji: "ONE PIECE", english: "One Piece", native: "ONE PIECE" },
      coverImage: { large: "", color: "#ff6b6b" },
      averageScore: 88,
      episodes: 1122,
      status: "RELEASING",
      format: "TV",
      countryOfOrigin: "JP",
      genres: ["Action", "Adventure", "Fantasy"],
      studios: { nodes: [{ id: 18, name: "Toei Animation", isAnimationStudio: true }] },
      nextAiringEpisode: {
        airingAt: nowSec + 259200,
        episode: 1123,
        timeUntilAiring: 259200,
      },
      siteUrl: "https://anilist.co/anime/21",
    },
    {
      id: 16498,
      type: "ANIME",
      title: { romaji: "Shingeki no Kyojin", english: "Attack on Titan", native: "進撃の巨人" },
      coverImage: { large: "", color: "#fbbf24" },
      averageScore: 85,
      episodes: 25,
      status: "FINISHED",
      format: "TV",
      countryOfOrigin: "JP",
      genres: ["Action", "Drama", "Mystery"],
      studios: { nodes: [{ id: 858, name: "Wit Studio", isAnimationStudio: true }] },
      siteUrl: "https://anilist.co/anime/16498",
    },
    {
      id: 5114,
      type: "ANIME",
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
      countryOfOrigin: "JP",
      genres: ["Action", "Adventure", "Drama"],
      studios: { nodes: [{ id: 4, name: "bones", isAnimationStudio: true }] },
      siteUrl: "https://anilist.co/anime/5114",
    },
  ];
}

const LOCAL_MANGA_FALLBACK: AniMedia[] = [
  {
    id: 30013,
    type: "MANGA",
    title: { romaji: "ONE PIECE", english: "One Piece", native: "ONE PIECE" },
    coverImage: { large: "", color: "#ff6b6b" },
    averageScore: 91,
    status: "RELEASING",
    format: "MANGA",
    countryOfOrigin: "JP",
    genres: ["Action", "Adventure", "Fantasy"],
    siteUrl: "https://anilist.co/manga/30013",
  },
  {
    id: 30002,
    type: "MANGA",
    title: { romaji: "Berserk", english: "Berserk", native: "ベルセルク" },
    coverImage: { large: "", color: "#94a3b8" },
    averageScore: 93,
    status: "RELEASING",
    format: "MANGA",
    countryOfOrigin: "JP",
    genres: ["Action", "Adventure", "Drama", "Fantasy"],
    siteUrl: "https://anilist.co/manga/30002",
  },
  {
    id: 105398,
    type: "MANGA",
    title: {
      romaji: "Na Honjaman Level Up",
      english: "Solo Leveling",
      native: "나 혼자만 레벨업",
    },
    coverImage: { large: "", color: "#38bdf8" },
    averageScore: 86,
    chapters: 201,
    status: "FINISHED",
    format: "MANGA",
    countryOfOrigin: "KR",
    genres: ["Action", "Adventure", "Fantasy"],
    siteUrl: "https://anilist.co/manga/105398",
  },
  {
    id: 107237,
    type: "MANGA",
    title: { romaji: "Quanzhi Gaoshou", english: "The King's Avatar", native: "全职高手" },
    coverImage: { large: "", color: "#fbbf24" },
    averageScore: 79,
    status: "FINISHED",
    format: "MANGA",
    countryOfOrigin: "CN",
    genres: ["Action", "Comedy"],
    siteUrl: "https://anilist.co/manga/107237",
  },
];

export async function fetchTrendingAnime(perPage = 12): Promise<AniMedia[]> {
  try {
    const data = await query<{ Page: { media: AniMedia[] } }>(
      `query ($perPage: Int) {
        Page(page: 1, perPage: $perPage) {
          media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ${MEDIA_FIELDS} }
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
          media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC, isAdult: false) { ${MEDIA_FIELDS} }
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

export async function fetchWeeklyAiringSchedule(perPage = 24): Promise<AniMedia[]> {
  try {
    const nowSec = Math.floor(Date.now() / 1000);
    const weekEndSec = nowSec + 7 * 86400;
    const data = await query<{
      Page: {
        airingSchedules: {
          airingAt: number;
          episode: number;
          timeUntilAiring: number;
          media: AniMedia | null;
        }[];
      };
    }>(
      `query ($start: Int, $end: Int, $perPage: Int) {
        Page(page: 1, perPage: $perPage) {
          airingSchedules(airingAt_greater: $start, airingAt_lesser: $end, sort: TIME) {
            airingAt
            episode
            timeUntilAiring
            media { ${MEDIA_FIELDS} }
          }
        }
      }`,
      { start: nowSec - 3600, end: weekEndSec, perPage },
    );

    const seen = new Set<number>();
    const results: AniMedia[] = [];
    for (const slot of data.Page.airingSchedules) {
      if (!slot.media || seen.has(slot.media.id)) continue;
      seen.add(slot.media.id);
      results.push({
        ...slot.media,
        nextAiringEpisode: {
          airingAt: slot.airingAt,
          episode: slot.episode,
          timeUntilAiring: slot.timeUntilAiring,
        },
      });
    }
    return results;
  } catch {
    return getLocalAnimeFallback().filter((m) => m.nextAiringEpisode);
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
          media(type: ANIME, season: $season, seasonYear: $year, sort: POPULARITY_DESC, isAdult: false) { ${MEDIA_FIELDS} }
        }
      }`,
      { season, year: now.getFullYear(), perPage },
    );
    return data.Page.media;
  } catch {
    return getLocalAnimeFallback().slice(0, perPage);
  }
}

export async function fetchTrendingManga(
  perPage = 12,
  genre?: string,
  countryOfOrigin?: MangaCountryFilter,
  search?: string,
): Promise<AniMedia[]> {
  const rawSearch = search?.trim() || "";
  const cleanSearch = rawSearch ? resolveAnimeSearchAlias(rawSearch) : undefined;
  const cleanCountry = countryOfOrigin || undefined;
  try {
    const data = await query<{ Page: { media: AniMedia[] } }>(
      `query ($perPage: Int, $genre: String, $country: CountryCode, $search: String) {
        Page(page: 1, perPage: $perPage) {
          media(
            type: MANGA
            sort: ${cleanSearch ? "SEARCH_MATCH" : "TRENDING_DESC"}
            genre: $genre
            countryOfOrigin: $country
            search: $search
            isAdult: false
          ) { ${MEDIA_FIELDS} }
        }
      }`,
      { perPage, genre: genre || undefined, country: cleanCountry, search: cleanSearch },
    );
    return data.Page.media;
  } catch {
    let list = LOCAL_MANGA_FALLBACK;
    if (genre) list = list.filter((m) => m.genres?.includes(genre));
    if (cleanCountry) list = list.filter((m) => m.countryOfOrigin === cleanCountry);
    if (cleanSearch) {
      const q = cleanSearch.toLowerCase();
      list = list.filter(
        (m) =>
          m.title.romaji.toLowerCase().includes(q) ||
          (m.title.english || "").toLowerCase().includes(q),
      );
    }
    return list.slice(0, perPage);
  }
}

export async function searchExploreAnime(
  opts: {
    perPage?: number;
    search?: string;
    genre?: string;
    format?: AnimeExploreFormatFilter;
    sort?: AnimeExploreSortFilter;
    season?: AnimeSeasonFilter;
    seasonYear?: number;
  } = {},
): Promise<AniMedia[]> {
  const perPage = opts.perPage ?? 12;
  const rawSearch = opts.search?.trim() || "";
  const cleanSearch = rawSearch ? resolveAnimeSearchAlias(rawSearch) : undefined;
  const cleanGenre = opts.genre || undefined;
  const cleanFormat = opts.format || undefined;
  const cleanSeason = opts.season || undefined;
  const cleanSeasonYear =
    typeof opts.seasonYear === "number" && Number.isFinite(opts.seasonYear) && opts.seasonYear > 0
      ? Math.floor(opts.seasonYear)
      : undefined;
  const sortKey = cleanSearch ? "SEARCH_MATCH" : opts.sort || "POPULARITY_DESC";

  try {
    const data = await query<{ Page: { media: AniMedia[] } }>(
      `query (
        $perPage: Int
        $search: String
        $genre: String
        $format: MediaFormat
        $season: MediaSeason
        $seasonYear: Int
      ) {
        Page(page: 1, perPage: $perPage) {
          media(
            type: ANIME
            sort: ${sortKey}
            search: $search
            genre: $genre
            format: $format
            season: $season
            seasonYear: $seasonYear
            isAdult: false
          ) { ${MEDIA_FIELDS} }
        }
      }`,
      {
        perPage,
        search: cleanSearch,
        genre: cleanGenre,
        format: cleanFormat,
        season: cleanSeason,
        seasonYear: cleanSeasonYear,
      },
    );
    return data.Page.media;
  } catch {
    let list = getLocalAnimeFallback();
    if (cleanGenre) list = list.filter((m) => m.genres?.includes(cleanGenre));
    if (cleanFormat) list = list.filter((m) => m.format === cleanFormat);
    if (cleanSeason) {
      list = list.filter((m) => !m.season || m.season.toUpperCase() === cleanSeason);
    }
    if (cleanSeasonYear) {
      list = list.filter((m) => !m.seasonYear || m.seasonYear === cleanSeasonYear);
    }
    if (cleanSearch) {
      const q = cleanSearch.toLowerCase();
      list = list.filter(
        (m) =>
          m.title.romaji.toLowerCase().includes(q) ||
          (m.title.english || "").toLowerCase().includes(q),
      );
    }
    if (sortKey === "SCORE_DESC") {
      list = list.slice().sort((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0));
    }
    return list.slice(0, perPage);
  }
}

export async function fetchAnimeByStudio(studioName: string, perPage = 12): Promise<AniMedia[]> {
  const clean = studioName.trim();
  if (!clean) return [];
  try {
    const data = await query<{
      Studio: { id: number; name: string; media?: { nodes?: AniMedia[] } } | null;
    }>(
      `query ($search: String, $perPage: Int) {
        Studio(search: $search) {
          id
          name
          media(sort: POPULARITY_DESC, isMain: true, page: 1, perPage: $perPage) {
            nodes { ${MEDIA_FIELDS} }
          }
        }
      }`,
      { search: clean, perPage },
    );
    return (data.Studio?.media?.nodes ?? []).filter((m) => m.type !== "MANGA");
  } catch {
    const needle = clean.toLowerCase();
    return getLocalAnimeFallback()
      .filter((m) => m.studios?.nodes?.some((s) => s.name.toLowerCase().includes(needle)))
      .slice(0, perPage);
  }
}

const DETAIL_EXTRA_FIELDS = `
  characters(perPage: 8, sort: [ROLE, FAVOURITES_DESC]) {
    edges {
      id
      role
      node {
        id
        name { full native }
        description(asHtml: false)
        image { large medium }
        siteUrl
      }
      voiceActors(language: JAPANESE, sort: FAVOURITES_DESC) {
        id
        name { full native }
        languageV2
        image { medium }
        siteUrl
      }
    }
  }
  staff(perPage: 6, sort: [RELEVANCE, ID]) {
    edges {
      id
      role
      node {
        id
        name { full native }
        image { medium }
      }
    }
  }
  relations {
    edges {
      id
      relationType(version: 2)
      node {
        id
        type
        title { romaji english native }
        coverImage { large }
        format
        status
        episodes
        chapters
        countryOfOrigin
        siteUrl
      }
    }
  }
  recommendations(perPage: 6, sort: [RATING_DESC]) {
    nodes {
      rating
      mediaRecommendation {
        id
        type
        title { romaji english native }
        coverImage { large }
        averageScore
        format
        episodes
        chapters
        countryOfOrigin
        siteUrl
      }
    }
  }
`;

export async function fetchMediaDetails(id: number): Promise<AniMediaDetail | null> {
  if (!Number.isFinite(id) || id <= 0) return null;
  try {
    const data = await query<{ Media: AniMediaDetail | null }>(
      `query ($id: Int) {
        Media(id: $id) {
          ${MEDIA_FIELDS}
          ${DETAIL_EXTRA_FIELDS}
        }
      }`,
      { id },
    );
    return data.Media;
  } catch {
    const fallbackMatch = [...getLocalAnimeFallback(), ...LOCAL_MANGA_FALLBACK].find(
      (m) => m.id === id,
    );
    return fallbackMatch ?? null;
  }
}

export async function searchMediaByTitle(
  search: string,
  type?: "ANIME" | "MANGA",
): Promise<AniMediaDetail | null> {
  const clean = search.trim();
  if (!clean) return null;
  try {
    const data = await query<{ Page: { media: AniMediaDetail[] } }>(
      `query ($search: String, $type: MediaType) {
        Page(page: 1, perPage: 1) {
          media(search: $search, type: $type, sort: SEARCH_MATCH, isAdult: false) {
            ${MEDIA_FIELDS}
            ${DETAIL_EXTRA_FIELDS}
          }
        }
      }`,
      { search: clean, type },
    );
    return data.Page.media?.[0] ?? null;
  } catch {
    return null;
  }
}

const COMPACT_LOOKUP_CACHE = new Map<string, AniMedia | null>();

export async function lookupCompactMedia(
  search: string,
  type?: "ANIME" | "MANGA",
): Promise<AniMedia | null> {
  const clean = search.trim();
  if (!clean) return null;
  const key = `${type ?? "ALL"}:${clean.toLowerCase()}`;
  if (COMPACT_LOOKUP_CACHE.has(key)) {
    return COMPACT_LOOKUP_CACHE.get(key) ?? null;
  }

  const runSearch = async (term: string): Promise<AniMedia | null> => {
    const data = await query<{ Page: { media: AniMedia[] } }>(
      `query ($search: String, $type: MediaType) {
        Page(page: 1, perPage: 1) {
          media(search: $search, type: $type, sort: SEARCH_MATCH, isAdult: false) {
            ${MEDIA_FIELDS}
          }
        }
      }`,
      { search: term, type },
    );
    return data.Page.media?.[0] ?? null;
  };

  try {
    let match = await runSearch(clean);
    if (!match) {
      const simplified = clean
        .replace(/\s*\([^)]*\)\s*/g, " ")
        .split(/[:\-–—]/)[0]
        ?.trim();
      if (
        simplified &&
        simplified.length >= 3 &&
        simplified.toLowerCase() !== clean.toLowerCase()
      ) {
        match = await runSearch(simplified);
      }
    }
    COMPACT_LOOKUP_CACHE.set(key, match);
    return match;
  } catch {
    return null;
  }
}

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
