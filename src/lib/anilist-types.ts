export type AniTrailer = {
  id?: string | null;
  site?: string | null;
  thumbnail?: string | null;
};

export type AniStreamingEpisode = {
  title?: string | null;
  thumbnail?: string | null;
  url?: string | null;
  site?: string | null;
};

export type AniExternalLink = {
  id?: number;
  url: string;
  site: string;
  type?: string | null;
};

export type AniStudioNode = {
  id: number;
  name: string;
  isAnimationStudio?: boolean;
};

export type AniRanking = {
  rank: number;
  type: "RATED" | "POPULAR" | string;
  context?: string | null;
  allTime?: boolean;
  season?: string | null;
  year?: number | null;
};

export type AniMedia = {
  id: number;
  idMal?: number | null;
  type?: "ANIME" | "MANGA";
  title: { romaji: string; english?: string | null; native?: string | null };
  coverImage: { large: string; color?: string | null };
  bannerImage?: string | null;
  averageScore?: number | null;
  popularity?: number | null;
  duration?: number | null;
  episodes?: number | null;
  chapters?: number | null;
  volumes?: number | null;
  status?: string | null;
  format?: string | null;
  season?: string | null;
  seasonYear?: number | null;
  countryOfOrigin?: string | null;
  genres?: string[];
  description?: string | null;
  startDate?: { year?: number; month?: number; day?: number };
  nextAiringEpisode?: { airingAt: number; episode: number; timeUntilAiring: number } | null;
  trailer?: AniTrailer | null;
  streamingEpisodes?: AniStreamingEpisode[];
  externalLinks?: AniExternalLink[];
  studios?: { nodes?: AniStudioNode[] } | null;
  rankings?: AniRanking[];
  siteUrl?: string;
};

export type AniCharacterEdge = {
  id: number;
  role?: "MAIN" | "SUPPORTING" | "BACKGROUND" | string | null;
  node: {
    id: number;
    name: { full: string; native?: string | null };
    description?: string | null;
    image?: { large?: string | null; medium?: string | null } | null;
    siteUrl?: string;
  };
  voiceActors?: {
    id: number;
    name: { full: string; native?: string | null };
    languageV2?: string | null;
    image?: { medium?: string | null } | null;
    siteUrl?: string;
  }[];
};

export type AniStaffEdge = {
  id: number;
  role?: string | null;
  node: {
    id: number;
    name: { full: string; native?: string | null };
    image?: { medium?: string | null } | null;
  };
};

export type AniRelationEdge = {
  id: number;
  relationType?: string | null;
  node: AniMedia;
};

export type AniRecommendationNode = {
  rating?: number | null;
  mediaRecommendation?: AniMedia | null;
};

export type AniMediaDetail = AniMedia & {
  characters?: { edges?: AniCharacterEdge[] } | null;
  staff?: { edges?: AniStaffEdge[] } | null;
  relations?: { edges?: AniRelationEdge[] } | null;
  recommendations?: { nodes?: AniRecommendationNode[] } | null;
};

export type MangaCountryFilter = "" | "JP" | "KR" | "CN";
export type AnimeExploreFormatFilter = "" | "TV" | "MOVIE" | "OVA" | "ONA";
export type AnimeExploreSortFilter = "POPULARITY_DESC" | "TRENDING_DESC" | "SCORE_DESC";
export type AnimeSeasonFilter = "" | "WINTER" | "SPRING" | "SUMMER" | "FALL";

export type AniThemesResult = {
  openings: string[];
  endings: string[];
};

export type AniNewsItem = {
  id: number;
  title: string;
  url: string;
  date: string | null;
  author: string | null;
  excerpt: string | null;
};

export type GlobalAniNewsItem = AniNewsItem & {
  animeId: number;
  animeTitle: string;
  animeCover: string;
  media: AniMedia;
};

export type WatchOrderStep = {
  id: number;
  title: string;
  format?: string | null;
  role: "prequel" | "current" | "sequel";
  media?: AniMedia;
};

export type AniCharacter = {
  id: number;
  name: { full: string; native?: string | null };
  image: { large: string; medium?: string | null };
  siteUrl?: string;
};
