import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  Compass,
  Film,
  Flame,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trophy,
  Tv,
  X,
} from "lucide-react";
import { useUserLists } from "@/hooks/useUserLists";
import {
  fetchAnimeByStudio,
  fetchSeasonalAnime,
  getMediaFormatLabel,
  getOfficialTrailerEmbedUrl,
  getOfficialTrailerThumbnail,
  localizeAnimeGenre,
  searchExploreAnime,
  type AniMedia,
  type AnimeExploreFormatFilter,
  type AnimeExploreSortFilter,
  type AnimeSeasonFilter,
} from "@/lib/anilist";
import { interpolate, useI18n } from "@/lib/i18n";
import AnimeDetailModal from "./AnimeDetailModal";
import {
  AnimeSheet,
  ErrorState,
  ExternalButton,
  LoadingShimmer,
  MediaCoverImage,
  SectionHeader,
  TrailerBackdropImage,
} from "./AnimeShared";
import { isLatinDominant } from "./anime-utils";

const PLATFORMS = [
  {
    id: "crunchyroll",
    name: "Crunchyroll",
    url: "https://www.crunchyroll.com/search?q=",
    mark: "CR",
  },
  {
    id: "netflix",
    name: "Netflix",
    url: "https://www.netflix.com/search?q=",
    mark: "NF",
  },
  {
    id: "tubi",
    name: "Tubi",
    url: "https://tubitv.com/search/",
    mark: "TB",
  },
  {
    id: "youtube",
    name: "YouTube — Muse Asia",
    url: "https://www.youtube.com/@MuseAsia/videos",
    mark: "YT",
  },
] as const;

const EXPLORE_SORTS: {
  id: AnimeExploreSortFilter;
  key: "sortTrending" | "sortPopular" | "sortTopRated";
}[] = [
  { id: "TRENDING_DESC", key: "sortTrending" },
  { id: "POPULARITY_DESC", key: "sortPopular" },
  { id: "SCORE_DESC", key: "sortTopRated" },
];

const EXPLORE_FORMATS: {
  id: AnimeExploreFormatFilter;
  key: "formatAll" | "formatTv" | "formatMovie";
}[] = [
  { id: "", key: "formatAll" },
  { id: "TV", key: "formatTv" },
  { id: "MOVIE", key: "formatMovie" },
];

const EXPLORE_GENRES = [
  "",
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Mystery",
  "Romance",
  "Sci-Fi",
] as const;

const CURRENT_YEAR = new Date().getFullYear();
const EXPLORE_YEARS = Array.from({ length: CURRENT_YEAR - 2017 }, (_, i) => CURRENT_YEAR - i);

const EXPLORE_SEASONS: {
  id: AnimeSeasonFilter;
  key: "seasonAll" | "seasonWinter" | "seasonSpring" | "seasonSummer" | "seasonFall";
}[] = [
  { id: "", key: "seasonAll" },
  { id: "WINTER", key: "seasonWinter" },
  { id: "SPRING", key: "seasonSpring" },
  { id: "SUMMER", key: "seasonSummer" },
  { id: "FALL", key: "seasonFall" },
];

export default function WatchTab({
  initialStudio,
  onClearStudio,
  onSelectStudio,
}: {
  initialStudio?: string;
  onClearStudio?: () => void;
  onSelectStudio?: (studioName: string) => void;
} = {}) {
  const { locale, dict } = useI18n();
  const aw = dict.anime.watch;
  const { items: trackedItems } = useUserLists();
  const [seasonal, setSeasonal] = useState<AniMedia[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [playerActive, setPlayerActive] = useState(false);
  const [activeTrailerId, setActiveTrailerId] = useState<number | null>(null);
  const [selectedMedia, setSelectedMedia] = useState<AniMedia | null>(null);

  const [activeStudio, setActiveStudio] = useState(initialStudio || "");
  const [forYouItems, setForYouItems] = useState<AniMedia[]>([]);

  const [exploreQuery, setExploreQuery] = useState("");
  const [debouncedExploreQuery, setDebouncedExploreQuery] = useState("");
  const [exploreSort, setExploreSort] = useState<AnimeExploreSortFilter>("TRENDING_DESC");
  const [exploreFormat, setExploreFormat] = useState<AnimeExploreFormatFilter>("");
  const [exploreGenre, setExploreGenre] = useState<string>("");
  const [exploreSeason, setExploreSeason] = useState<AnimeSeasonFilter>("");
  const [exploreYear, setExploreYear] = useState<string>("");
  const [exploreResults, setExploreResults] = useState<AniMedia[] | null>(null);
  const [exploreLoading, setExploreLoading] = useState(true);
  const [exploreError, setExploreError] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setActiveStudio(initialStudio || "");
  }, [initialStudio]);

  const trackedIds = useMemo(() => new Set(trackedItems.map((it) => it.id)), [trackedItems]);

  const topTasteGenre = useMemo(() => {
    const counts = new Map<string, number>();
    for (const it of trackedItems) {
      if (!Array.isArray(it.genres) || it.genres.length === 0) continue;
      const weight =
        it.score != null && it.score >= 7 ? 2 : it.score != null && it.score <= 4 ? 0 : 1;
      if (weight <= 0) continue;
      for (const g of it.genres) {
        counts.set(g, (counts.get(g) ?? 0) + weight);
      }
    }
    let bestGenre = "";
    let bestWeight = 0;
    for (const [genre, weight] of counts.entries()) {
      if (weight > bestWeight) {
        bestGenre = genre;
        bestWeight = weight;
      }
    }
    return bestGenre;
  }, [trackedItems]);

  useEffect(() => {
    if (!topTasteGenre) {
      setForYouItems([]);
      return;
    }
    let cancelled = false;
    searchExploreAnime({ genre: topTasteGenre, sort: "SCORE_DESC", perPage: 10 })
      .then((res) => {
        if (cancelled) return;
        setForYouItems(res.filter((m) => !trackedIds.has(m.id)).slice(0, 6));
      })
      .catch(() => {
        if (!cancelled) setForYouItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [topTasteGenre, trackedIds]);

  const load = () => {
    setLoading(true);
    setError(false);
    fetchSeasonalAnime(12)
      .then(setSeasonal)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedExploreQuery(exploreQuery.trim());
    }, 320);
    return () => window.clearTimeout(timer);
  }, [exploreQuery]);

  const loadExplorer = (
    q: string,
    sort: AnimeExploreSortFilter,
    format: AnimeExploreFormatFilter,
    genre: string,
    season: AnimeSeasonFilter,
    yearStr: string,
    studioName: string,
  ) => {
    setExploreLoading(true);
    setExploreError(false);
    if (studioName) {
      fetchAnimeByStudio(studioName, 12)
        .then(setExploreResults)
        .catch(() => setExploreError(true))
        .finally(() => setExploreLoading(false));
      return;
    }
    const parsedYear = yearStr ? Number(yearStr) : undefined;
    searchExploreAnime({
      perPage: 12,
      search: q || undefined,
      sort,
      format,
      genre: genre || undefined,
      season: season || undefined,
      seasonYear: parsedYear && Number.isFinite(parsedYear) ? parsedYear : undefined,
    })
      .then(setExploreResults)
      .catch(() => setExploreError(true))
      .finally(() => setExploreLoading(false));
  };

  useEffect(() => {
    loadExplorer(
      debouncedExploreQuery,
      exploreSort,
      exploreFormat,
      exploreGenre,
      exploreSeason,
      exploreYear,
      activeStudio,
    );
  }, [
    debouncedExploreQuery,
    exploreSort,
    exploreFormat,
    exploreGenre,
    exploreSeason,
    exploreYear,
    activeStudio,
  ]);

  const clearStudio = () => {
    setActiveStudio("");
    onClearStudio?.();
  };

  const resetExplorer = () => {
    clearStudio();
    setExploreQuery("");
    setDebouncedExploreQuery("");
    setExploreSort("TRENDING_DESC");
    setExploreFormat("");
    setExploreGenre("");
    setExploreSeason("");
    setExploreYear("");
  };

  const isTopAllTimeActive = exploreSort === "SCORE_DESC" && !activeStudio;
  const isTrendingActive = exploreSort === "TRENDING_DESC" && !exploreFormat && !activeStudio;

  // Count only filters managed inside the Filter Sheet so top-bar presets never inflate the badge.
  const activeAdvancedFilterCount =
    (exploreSort === "POPULARITY_DESC" ? 1 : 0) +
    (exploreGenre ? 1 : 0) +
    (exploreSeason ? 1 : 0) +
    (exploreYear ? 1 : 0);

  const seasonLabelById = (id: AnimeSeasonFilter): string => {
    const match = EXPLORE_SEASONS.find((s) => s.id === id);
    return match ? aw[match.key] : "";
  };

  const trailerItems = useMemo(
    () =>
      (seasonal ?? []).filter((m) => getOfficialTrailerEmbedUrl(m.trailer) !== null).slice(0, 4),
    [seasonal],
  );

  return (
    <div className="ams-tab-content">
      {/* Personalized Taste Picks based on real tracked genres */}
      {topTasteGenre && forYouItems.length > 0 && (
        <>
          <SectionHeader
            icon={<Sparkles size={18} className="ams-ico-gold" />}
            title={aw.forYouTitle}
            subtitle={interpolate(aw.forYouSubtitle, {
              genre: localizeAnimeGenre(topTasteGenre, locale),
            })}
          />
          <div className="ams-foryou-carousel otk-scroll-rail">
            {forYouItems.map((m) => {
              const title = m.title.english || m.title.romaji;
              const inList = trackedIds.has(m.id);
              return (
                <article
                  key={`fy-${m.id}`}
                  className="ams-seasonal-card ams-poster-card ams-foryou-slide"
                >
                  <button
                    type="button"
                    className="ams-poster-hit"
                    onClick={() => setSelectedMedia(m)}
                  >
                    <MediaCoverImage
                      src={m.coverImage.large}
                      alt={title}
                      className="ams-seasonal-img"
                    />
                    <div className="ams-seasonal-info">
                      <div
                        className={`ams-seasonal-title ${isLatinDominant(title) ? "ams-title-latin" : ""}`}
                        dir={isLatinDominant(title) ? "ltr" : "auto"}
                      >
                        {title}
                      </div>
                      {m.averageScore != null && (
                        <div className="ams-seasonal-meta">
                          <span className="ams-inline-rating" dir="ltr">
                            <Star size={11} className="ams-star-ico" aria-hidden="true" />
                            <span>{(m.averageScore / 10).toFixed(1)}</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                  {inList && (
                    <span
                      className="ams-poster-saved-badge"
                      aria-label={aw.inListAria}
                      title={aw.inListAria}
                    >
                      <Check size={12} aria-hidden="true" />
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Unified Live In-App Anime Explorer */}
      <SectionHeader
        icon={<Compass size={18} className="ams-ico-accent" />}
        title={aw.exploreTitle}
        subtitle={aw.exploreSubtitle}
      />

      {activeStudio && (
        <div className="ams-active-studio-bar">
          <span className="ams-active-studio-label">
            <Building2 size={14} aria-hidden="true" />
            <span>{interpolate(aw.studioFilterLabel, { studio: activeStudio })}</span>
          </span>
          <button
            type="button"
            className="ams-active-studio-clear"
            onClick={clearStudio}
            aria-label={aw.clearStudioAria}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="ams-explore-box">
        <div className="ams-explore-top-row">
          <div className="ams-search-input-wrap ams-explore-search-wrap">
            <Search size={16} className="ams-explore-search-ico" aria-hidden="true" />
            <input
              className="ams-search-input"
              placeholder={aw.exploreSearchPlaceholder}
              value={exploreQuery}
              onChange={(e) => {
                if (activeStudio) clearStudio();
                setExploreQuery(e.target.value);
              }}
              aria-label={aw.exploreSearchAria}
            />
            {exploreQuery && (
              <button
                type="button"
                className="ams-quotes-search-clear"
                onClick={() => setExploreQuery("")}
                aria-label={aw.clearSearchAria}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            className={`ams-filter-trigger-btn ${activeAdvancedFilterCount > 0 ? "active" : ""}`}
            onClick={() => setFiltersOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>{aw.filtersBtn}</span>
            {activeAdvancedFilterCount > 0 && (
              <span className="ams-filter-badge ams-tabular">{activeAdvancedFilterCount}</span>
            )}
          </button>
        </div>

        <div className="ams-explore-preset-grid" role="tablist" aria-label={aw.exploreTitle}>
          <button
            type="button"
            role="tab"
            aria-selected={isTrendingActive}
            className={`ams-weekly-chip ams-preset-grid-btn ${isTrendingActive ? "active" : ""}`}
            onClick={() => {
              clearStudio();
              setExploreSort("TRENDING_DESC");
              setExploreFormat("");
            }}
          >
            {aw.sortTrending}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isTopAllTimeActive}
            className={`ams-weekly-chip ams-preset-grid-btn ${isTopAllTimeActive ? "active" : ""}`}
            onClick={() => {
              clearStudio();
              setExploreSort((prev) => (prev === "SCORE_DESC" ? "TRENDING_DESC" : "SCORE_DESC"));
            }}
          >
            <Trophy size={12} aria-hidden="true" />
            <span>{aw.topShortPreset}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={exploreFormat === "TV" && !activeStudio}
            className={`ams-weekly-chip ams-preset-grid-btn ${exploreFormat === "TV" && !activeStudio ? "active" : ""}`}
            onClick={() => {
              clearStudio();
              setExploreFormat((prev) => (prev === "TV" ? "" : "TV"));
            }}
          >
            {aw.formatTvShort}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={exploreFormat === "MOVIE" && !activeStudio}
            className={`ams-weekly-chip ams-preset-grid-btn ${exploreFormat === "MOVIE" && !activeStudio ? "active" : ""}`}
            onClick={() => {
              clearStudio();
              setExploreFormat((prev) => (prev === "MOVIE" ? "" : "MOVIE"));
            }}
          >
            {aw.formatMovie}
          </button>
        </div>

        {(exploreSort === "POPULARITY_DESC" || exploreGenre || exploreSeason || exploreYear) && (
          <div className="ams-active-filters-strip">
            {exploreSort === "POPULARITY_DESC" && (
              <button
                type="button"
                className="ams-active-filter-chip"
                onClick={() => setExploreSort("TRENDING_DESC")}
                aria-label={`${aw.removeFilterAria}: ${aw.sortPopular}`}
              >
                <span>{aw.sortPopular}</span>
                <X size={12} aria-hidden="true" />
              </button>
            )}
            {exploreGenre && (
              <button
                type="button"
                className="ams-active-filter-chip"
                onClick={() => setExploreGenre("")}
                aria-label={`${aw.removeFilterAria}: ${localizeAnimeGenre(exploreGenre, locale)}`}
              >
                <span>{localizeAnimeGenre(exploreGenre, locale)}</span>
                <X size={12} aria-hidden="true" />
              </button>
            )}
            {exploreSeason && (
              <button
                type="button"
                className="ams-active-filter-chip"
                onClick={() => setExploreSeason("")}
                aria-label={`${aw.removeFilterAria}: ${seasonLabelById(exploreSeason)}`}
              >
                <span>{seasonLabelById(exploreSeason)}</span>
                <X size={12} aria-hidden="true" />
              </button>
            )}
            {exploreYear && (
              <button
                type="button"
                className="ams-active-filter-chip ams-tabular"
                onClick={() => setExploreYear("")}
                aria-label={`${aw.removeFilterAria}: ${exploreYear}`}
              >
                <span>{exploreYear}</span>
                <X size={12} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      <AnimeSheet
        open={filtersOpen}
        title={aw.filtersSheetTitle}
        closeAria={aw.filtersCloseAria}
        onClose={() => setFiltersOpen(false)}
        footer={
          <div className="ams-filter-sheet-footer">
            <button
              type="button"
              className="ams-ext-btn ams-ext-ghost"
              onClick={() => {
                resetExplorer();
                setFiltersOpen(false);
              }}
            >
              {aw.filtersResetBtn}
            </button>
            <button
              type="button"
              className="ams-ext-btn ams-ext-primary"
              onClick={() => setFiltersOpen(false)}
            >
              {aw.filtersApplyBtn}
            </button>
          </div>
        }
      >
        <div className="ams-filter-sheet-sections">
          <div className="ams-filter-sheet-group">
            <div className="ams-filter-sheet-label">{aw.filtersSortLabel}</div>
            <div className="ams-filter-sheet-grid ams-sheet-grid-3">
              {EXPLORE_SORTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`ams-sheet-chip ${exploreSort === s.id ? "active" : ""}`}
                  onClick={() => {
                    clearStudio();
                    setExploreSort(s.id);
                  }}
                >
                  {aw[s.key]}
                </button>
              ))}
            </div>
          </div>

          <div className="ams-filter-sheet-group">
            <div className="ams-filter-sheet-label">{aw.filtersFormatLabel}</div>
            <div className="ams-filter-sheet-grid ams-sheet-grid-3">
              {EXPLORE_FORMATS.map((f) => (
                <button
                  key={f.id || "all"}
                  type="button"
                  className={`ams-sheet-chip ${exploreFormat === f.id ? "active" : ""}`}
                  onClick={() => {
                    clearStudio();
                    setExploreFormat(f.id);
                  }}
                >
                  {aw[f.key]}
                </button>
              ))}
            </div>
          </div>

          <div className="ams-filter-sheet-group">
            <div className="ams-filter-sheet-label">{aw.filtersGenreLabel}</div>
            <div className="ams-filter-sheet-grid ams-sheet-grid-3">
              {EXPLORE_GENRES.map((g) => (
                <button
                  key={g || "all-genres"}
                  type="button"
                  className={`ams-sheet-chip ${exploreGenre === g ? "active" : ""}`}
                  onClick={() => {
                    clearStudio();
                    setExploreGenre(g);
                  }}
                >
                  {g ? localizeAnimeGenre(g, locale) : aw.formatAll}
                </button>
              ))}
            </div>
          </div>

          <div className="ams-filter-sheet-group">
            <div className="ams-filter-sheet-label">{aw.filtersSeasonLabel}</div>
            <div className="ams-filter-sheet-grid ams-sheet-grid-5">
              {EXPLORE_SEASONS.map((s) => (
                <button
                  key={s.id || "all-seasons"}
                  type="button"
                  className={`ams-sheet-chip ams-sheet-chip-compact ${exploreSeason === s.id ? "active" : ""}`}
                  onClick={() => {
                    clearStudio();
                    setExploreSeason(s.id);
                  }}
                >
                  {s.id ? aw[s.key] : aw.formatAll}
                </button>
              ))}
            </div>
          </div>

          <div className="ams-filter-sheet-group">
            <div className="ams-filter-sheet-label">{aw.filtersYearLabel}</div>
            <div className="ams-filter-sheet-grid ams-sheet-grid-5">
              <button
                type="button"
                className={`ams-sheet-chip ams-sheet-chip-compact ${exploreYear === "" ? "active" : ""}`}
                onClick={() => {
                  clearStudio();
                  setExploreYear("");
                }}
              >
                {aw.formatAll}
              </button>
              {EXPLORE_YEARS.map((y) => (
                <button
                  key={y}
                  type="button"
                  className={`ams-sheet-chip ams-sheet-chip-compact ams-tabular ${exploreYear === String(y) ? "active" : ""}`}
                  onClick={() => {
                    clearStudio();
                    setExploreYear(String(y));
                  }}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>
        </div>
      </AnimeSheet>

      {exploreLoading && <LoadingShimmer count={4} />}
      {exploreError && (
        <ErrorState
          onRetry={() =>
            loadExplorer(
              debouncedExploreQuery,
              exploreSort,
              exploreFormat,
              exploreGenre,
              exploreSeason,
              exploreYear,
              activeStudio,
            )
          }
        />
      )}
      {exploreResults && !exploreLoading && exploreResults.length === 0 && (
        <div className="ams-coming">
          <div className="ams-coming-icon">
            <Search size={28} className="ams-ico-muted" aria-hidden="true" />
          </div>
          <h3>{aw.exploreEmptyTitle}</h3>
          <p>{activeStudio ? aw.studioEmptyDesc : aw.exploreEmptyDesc}</p>
          <button
            type="button"
            className="ams-ext-btn ams-ext-primary ams-empty-reset"
            onClick={resetExplorer}
          >
            {aw.exploreResetBtn}
          </button>
        </div>
      )}
      {exploreResults && !exploreLoading && exploreResults.length > 0 && (
        <div className="ams-seasonal-grid">
          {exploreResults.map((m) => {
            const title = m.title.english || m.title.romaji;
            const inList = trackedIds.has(m.id);
            return (
              <article key={`exp-${m.id}`} className="ams-seasonal-card ams-poster-card">
                <button
                  type="button"
                  className="ams-poster-hit"
                  onClick={() => setSelectedMedia(m)}
                >
                  <MediaCoverImage
                    src={m.coverImage.large}
                    alt={title}
                    className="ams-seasonal-img"
                  />
                  <div className="ams-seasonal-info">
                    <div
                      className={`ams-seasonal-title ${isLatinDominant(title) ? "ams-title-latin" : ""}`}
                      dir={isLatinDominant(title) ? "ltr" : "auto"}
                    >
                      {title}
                    </div>
                    <div className="ams-seasonal-meta">
                      <span>
                        {getMediaFormatLabel(m.format, locale) || m.format}
                        {m.episodes ? ` · ${m.episodes} ${aw.episodesUnit}` : ""}
                      </span>
                      {m.averageScore != null && (
                        <span className="ams-inline-rating" dir="ltr">
                          <span aria-hidden="true">·</span>
                          <Star size={11} className="ams-star-ico" aria-hidden="true" />
                          <span>{(m.averageScore / 10).toFixed(1)}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </button>
                {inList && (
                  <span
                    className="ams-poster-saved-badge"
                    aria-label={aw.inListAria}
                    title={aw.inListAria}
                  >
                    <Check size={12} aria-hidden="true" />
                  </span>
                )}
              </article>
            );
          })}
        </div>
      )}

      <SectionHeader
        icon={<Tv size={18} className="ams-ico-accent" />}
        title={aw.museTitle}
        subtitle={aw.museSubtitle}
      />
      <div className="ams-yt-frame">
        {playerActive ? (
          <iframe
            src="https://www.youtube-nocookie.com/embed/videoseries?list=PL3_dh4HFcbNuP4WlVCQQiKwTJjGLeF4yj&autoplay=1&rel=0"
            title="Muse Asia"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="ams-yt-facade"
            onClick={() => setPlayerActive(true)}
            aria-label={aw.musePlayAria}
          >
            <div className="ams-yt-facade-glow" aria-hidden="true" />
            <span className="ams-yt-play-btn" aria-hidden="true">
              <Play size={24} fill="currentColor" />
            </span>
            <span className="ams-yt-facade-title">{aw.museFacadeTitle}</span>
            <span className="ams-yt-facade-sub">{aw.museFacadeSub}</span>
          </button>
        )}
      </div>
      <div className="ams-center-row">
        <ExternalButton href="https://www.youtube.com/@MuseAsia">
          {aw.openYoutubeBtn}
        </ExternalButton>
      </div>

      <SectionHeader
        icon={<Search size={18} className="ams-ico-sky" />}
        title={aw.whereTitle}
        subtitle={aw.whereSubtitle}
      />
      <div className="ams-search-row">
        <input
          className="ams-search-input"
          placeholder={aw.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label={aw.searchAria}
        />
      </div>
      <div className="ams-platforms">
        {PLATFORMS.map((p) => {
          const q = encodeURIComponent(search || "anime");
          return (
            <a
              key={p.name}
              href={search ? `${p.url}${q}` : p.url.replace(/search.*/, "")}
              target="_blank"
              rel="noopener noreferrer"
              className="ams-platform"
            >
              <div className={`ams-platform-icon brand-${p.id}`} aria-hidden="true">
                {p.mark}
              </div>
              <div className="ams-platform-info">
                <div className="ams-platform-name">{p.name}</div>
                <div className="ams-platform-desc">{aw.platforms[p.id]}</div>
              </div>
              <div className="ams-platform-cta">{aw.searchCta}</div>
            </a>
          );
        })}
      </div>

      {trailerItems.length > 0 && (
        <>
          <SectionHeader
            icon={<Film size={18} className="ams-ico-purple" />}
            title={aw.trailersTitle}
            subtitle={aw.trailersSubtitle}
          />
          <div className="ams-trailers-grid">
            {trailerItems.map((m) => {
              const title = m.title.english || m.title.romaji;
              const embedUrl = getOfficialTrailerEmbedUrl(m.trailer)!;
              const isPlaying = activeTrailerId === m.id;
              return (
                <div key={`trailer-${m.id}`} className="ams-trailer-card">
                  <div className="ams-yt-frame">
                    {isPlaying ? (
                      <iframe
                        src={`${embedUrl}&autoplay=1`}
                        title={title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <button
                        type="button"
                        className="ams-yt-facade"
                        onClick={() => setActiveTrailerId(m.id)}
                        aria-label={`${aw.playTrailerBtn}: ${title}`}
                      >
                        <TrailerBackdropImage
                          candidates={[
                            getOfficialTrailerThumbnail(m.trailer),
                            m.bannerImage,
                            m.coverImage.large,
                          ]}
                          className="ams-detail-trailer-bg"
                        />
                        <div className="ams-yt-facade-glow" aria-hidden="true" />
                        <span className="ams-yt-play-btn" aria-hidden="true">
                          <Play size={22} fill="currentColor" />
                        </span>
                        <span className="ams-yt-facade-sub">{aw.playTrailerBtn}</span>
                      </button>
                    )}
                  </div>
                  <div className="ams-trailer-card-foot">
                    <span className="ams-trailer-card-title" dir="auto">
                      {title}
                    </span>
                    <button
                      type="button"
                      className="ams-detail-trigger"
                      onClick={() => setSelectedMedia(m)}
                    >
                      <span>{aw.detailsBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <SectionHeader
        icon={<Flame size={18} className="ams-ico-gold" />}
        title={aw.seasonalTitle}
        subtitle={aw.seasonalSubtitle}
      />
      {loading && <LoadingShimmer count={6} />}
      {error && <ErrorState onRetry={load} />}
      {seasonal && (
        <div className="ams-seasonal-grid">
          {seasonal.map((m) => {
            const title = m.title.english || m.title.romaji;
            const streamCount = m.streamingEpisodes?.length ?? 0;
            const inList = trackedIds.has(m.id);
            return (
              <article key={m.id} className="ams-seasonal-card ams-poster-card">
                <button
                  type="button"
                  className="ams-poster-hit"
                  onClick={() => setSelectedMedia(m)}
                >
                  <MediaCoverImage
                    src={m.coverImage.large}
                    alt={title}
                    className="ams-seasonal-img"
                  />
                  <div className="ams-seasonal-info">
                    <div
                      className={`ams-seasonal-title ${isLatinDominant(title) ? "ams-title-latin" : ""}`}
                      dir={isLatinDominant(title) ? "ltr" : "auto"}
                    >
                      {title}
                    </div>
                    <div className="ams-seasonal-meta">
                      <span>
                        {getMediaFormatLabel(m.format, locale) || m.format} · {m.episodes ?? "?"}{" "}
                        {aw.episodesUnit}
                      </span>
                      {m.averageScore != null && (
                        <span className="ams-inline-rating" dir="ltr">
                          <span aria-hidden="true">·</span>
                          <Star size={11} className="ams-star-ico" aria-hidden="true" />
                          <span>{(m.averageScore / 10).toFixed(1)}</span>
                        </span>
                      )}
                      {streamCount > 0 && (
                        <span className="ams-seasonal-stream-note">
                          · {interpolate(aw.streamingCount, { count: streamCount })}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
                {inList && (
                  <span
                    className="ams-poster-saved-badge"
                    aria-label={aw.inListAria}
                    title={aw.inListAria}
                  >
                    <Check size={12} aria-hidden="true" />
                  </span>
                )}
              </article>
            );
          })}
        </div>
      )}

      {selectedMedia && (
        <AnimeDetailModal
          media={selectedMedia}
          fallbackCover={selectedMedia.coverImage.large}
          onClose={() => setSelectedMedia(null)}
          onSelectStudio={(studioName) => {
            setSelectedMedia(null);
            setActiveStudio(studioName);
            onSelectStudio?.(studioName);
          }}
        />
      )}
    </div>
  );
}
