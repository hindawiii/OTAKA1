import { useEffect, useMemo, useState } from "react";
import { BookOpen, Check, Flame, Globe, Search, Star, Tag, X } from "lucide-react";
import { useUserLists } from "@/hooks/useUserLists";
import {
  fetchTrendingManga,
  getMediaOriginLabel,
  getMediaStatusLabel,
  type AniMedia,
  type MangaCountryFilter,
} from "@/lib/anilist";
import { interpolate, useI18n } from "@/lib/i18n";
import AnimeDetailModal from "./AnimeDetailModal";
import {
  ErrorState,
  ExternalButton,
  LoadingShimmer,
  MediaCoverImage,
  SectionHeader,
} from "./AnimeShared";
import { isLatinDominant } from "./anime-utils";

const MANGA_PLATFORMS = [
  {
    id: "mangaplus",
    name: "MANGA Plus by SHUEISHA",
    url: "https://mangaplus.shueisha.co.jp/",
    mark: "MP",
  },
  {
    id: "viz",
    name: "VIZ Media — Shonen Jump",
    url: "https://www.viz.com/shonenjump",
    mark: "VZ",
  },
  {
    id: "webtoons",
    name: "Webtoons",
    url: "https://www.webtoons.com/",
    mark: "WT",
  },
  {
    id: "comixology",
    name: "ComiXology — Free",
    url: "https://www.amazon.com/comixology",
    mark: "CX",
  },
] as const;

const ORIGINS: { id: MangaCountryFilter; key: "all" | "jp" | "kr" | "cn" }[] = [
  { id: "", key: "all" },
  { id: "JP", key: "jp" },
  { id: "KR", key: "kr" },
  { id: "CN", key: "cn" },
];

const GENRE_ROW_SHORT = [
  { id: "", key: "all" },
  { id: "Horror", key: "horror" },
  { id: "Action", key: "action" },
  { id: "Sports", key: "sports" },
  { id: "Comedy", key: "comedy" },
] as const;

const GENRE_ROW_LONG = [
  { id: "Romance", key: "romance" },
  { id: "Fantasy", key: "fantasy" },
  { id: "Sci-Fi", key: "scifi" },
  { id: "Slice of Life", key: "sliceOfLife" },
] as const;

export default function MangaTab() {
  const { locale, dict } = useI18n();
  const am = dict.anime.manga;
  const { items: trackedItems } = useUserLists();
  const [manga, setManga] = useState<AniMedia[] | null>(null);
  const [origin, setOrigin] = useState<MangaCountryFilter>("");
  const [genre, setGenre] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<AniMedia | null>(null);

  const trackedIds = useMemo(() => new Set(trackedItems.map((it) => it.id)), [trackedItems]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 320);
    return () => window.clearTimeout(timer);
  }, [search]);

  const load = (g: string, o: MangaCountryFilter, q: string) => {
    setLoading(true);
    setError(false);
    fetchTrendingManga(16, g || undefined, o, q || undefined)
      .then(setManga)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(genre, origin, debouncedSearch);
  }, [genre, origin, debouncedSearch]);

  const resetFilters = () => {
    setOrigin("");
    setGenre("");
    setSearch("");
    setDebouncedSearch("");
  };

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<BookOpen size={18} className="ams-ico-green" />}
        title={am.officialTitle}
        subtitle={am.officialSubtitle}
      />
      <div className="ams-platforms">
        {MANGA_PLATFORMS.map((p) => (
          <a
            key={p.name}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ams-platform"
          >
            <div className={`ams-platform-icon brand-${p.id}`} aria-hidden="true">
              {p.mark}
            </div>
            <div className="ams-platform-info">
              <div className="ams-platform-name">{p.name}</div>
              <div className="ams-platform-desc">{am.platforms[p.id]}</div>
            </div>
            <div className="ams-platform-cta">{am.openCta}</div>
          </a>
        ))}
      </div>

      <SectionHeader icon={<Search size={18} className="ams-ico-sky" />} title={am.searchTitle} />
      <div className="ams-search-row ams-search-row-wrap">
        <div className="ams-search-input-wrap">
          <input
            className="ams-search-input"
            placeholder={am.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={am.searchAria}
          />
          {search && (
            <button
              type="button"
              className="ams-quotes-search-clear"
              onClick={() => setSearch("")}
              aria-label={am.clearSearchAria}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <ExternalButton
          variant="ghost"
          href={`https://mangaplus.shueisha.co.jp/search_result?keyword=${encodeURIComponent(
            search || "manga",
          )}`}
        >
          {am.searchBtn}
        </ExternalButton>
      </div>

      <SectionHeader
        icon={<Globe size={18} className="ams-ico-accent" />}
        title={am.originsTitle}
      />
      <div className="ams-cat-bar ams-origins-bar" role="tablist" aria-label={am.originsAria}>
        {ORIGINS.map((o) => (
          <button
            key={o.id || "all"}
            type="button"
            role="tab"
            aria-selected={origin === o.id}
            className={`ams-cat-pill ${origin === o.id ? "active" : ""}`}
            onClick={() => setOrigin(o.id)}
          >
            {am.origins[o.key]}
          </button>
        ))}
      </div>

      <SectionHeader icon={<Tag size={18} className="ams-ico-purple" />} title={am.genresTitle} />
      <div className="ams-cat-bar ams-genres-2row" role="tablist" aria-label={am.genresAria}>
        <div className="ams-genres-row">
          {GENRE_ROW_SHORT.map((g) => (
            <button
              key={g.id || "all"}
              type="button"
              role="tab"
              aria-selected={genre === g.id}
              className={`ams-cat-pill ${genre === g.id ? "active" : ""}`}
              onClick={() => setGenre(g.id)}
            >
              {am.genres[g.key]}
            </button>
          ))}
        </div>
        <div className="ams-genres-row">
          {GENRE_ROW_LONG.map((g) => (
            <button
              key={g.id || "all"}
              type="button"
              role="tab"
              aria-selected={genre === g.id}
              className={`ams-cat-pill ${genre === g.id ? "active" : ""}`}
              onClick={() => setGenre(g.id)}
            >
              {am.genres[g.key]}
            </button>
          ))}
        </div>
      </div>

      <SectionHeader
        icon={<Flame size={18} className="ams-ico-gold" />}
        title={am.trendingTitle}
        subtitle={am.trendingSubtitle}
      />
      {loading && <LoadingShimmer count={6} />}
      {error && <ErrorState onRetry={() => load(genre, origin, debouncedSearch)} />}
      {manga && !loading && manga.length === 0 && (
        <div className="ams-coming">
          <div className="ams-coming-icon">
            <Search size={28} className="ams-ico-muted" aria-hidden="true" />
          </div>
          <h3>{am.emptyTitle}</h3>
          <p>{am.emptyDesc}</p>
          <button
            type="button"
            className="ams-ext-btn ams-ext-primary ams-empty-reset"
            onClick={resetFilters}
          >
            {am.resetFilterBtn}
          </button>
        </div>
      )}
      {manga && !loading && manga.length > 0 && (
        <div className="ams-seasonal-grid">
          {manga.map((m) => {
            const title = m.title.english || m.title.romaji;
            const originLabel = getMediaOriginLabel(m.countryOfOrigin, m.format, locale);
            const statusLabel = m.status ? getMediaStatusLabel(m.status, locale) : null;
            const progressCount = m.chapters
              ? interpolate(am.chaptersUnit, { count: m.chapters })
              : m.volumes
                ? interpolate(am.volumesUnit, { count: m.volumes })
                : null;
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
                      <span>{originLabel || m.format || "MANGA"}</span>
                      {m.averageScore != null && (
                        <span className="ams-inline-rating" dir="ltr">
                          <span aria-hidden="true">·</span>
                          <Star size={11} className="ams-star-ico" aria-hidden="true" />
                          <span>{(m.averageScore / 10).toFixed(1)}</span>
                        </span>
                      )}
                    </div>
                    {(progressCount || statusLabel) && (
                      <div className="ams-seasonal-meta">
                        {[progressCount, statusLabel].filter(Boolean).join(" · ")}
                      </div>
                    )}
                  </div>
                </button>
                {inList && (
                  <span
                    className="ams-poster-saved-badge"
                    aria-label={am.inListAria}
                    title={am.inListAria}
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
        />
      )}
    </div>
  );
}
