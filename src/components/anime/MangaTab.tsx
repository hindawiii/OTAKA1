import { useEffect, useState } from "react";
import { BookOpen, Flame, Search, Star, Tag } from "lucide-react";
import { fetchTrendingManga, type AniMedia } from "@/lib/anilist";
import { useI18n } from "@/lib/i18n";
import {
  SectionHeader,
  ExternalButton,
  LoadingShimmer,
  ErrorState,
  MediaCoverImage,
} from "./AnimeShared";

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

const GENRES = [
  { id: "", key: "all" },
  { id: "Action", key: "action" },
  { id: "Romance", key: "romance" },
  { id: "Comedy", key: "comedy" },
  { id: "Fantasy", key: "fantasy" },
  { id: "Horror", key: "horror" },
  { id: "Sci-Fi", key: "scifi" },
  { id: "Slice of Life", key: "sliceOfLife" },
  { id: "Sports", key: "sports" },
] as const;

export default function MangaTab() {
  const { dict } = useI18n();
  const am = dict.anime.manga;
  const [manga, setManga] = useState<AniMedia[] | null>(null);
  const [genre, setGenre] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = (g: string) => {
    setLoading(true);
    setError(false);
    fetchTrendingManga(12, g || undefined)
      .then(setManga)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(genre);
  }, [genre]);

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
      <div className="ams-search-row">
        <input
          className="ams-search-input"
          placeholder={am.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label={am.searchAria}
        />
        <ExternalButton
          href={`https://mangaplus.shueisha.co.jp/search_result?keyword=${encodeURIComponent(
            search || "manga",
          )}`}
        >
          {am.searchBtn}
        </ExternalButton>
      </div>

      <SectionHeader icon={<Tag size={18} className="ams-ico-purple" />} title={am.genresTitle} />
      <div className="ams-cat-bar wrap" role="tablist" aria-label={am.genresAria}>
        {GENRES.map((g) => (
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

      <SectionHeader
        icon={<Flame size={18} className="ams-ico-gold" />}
        title={am.trendingTitle}
        subtitle={am.trendingSubtitle}
      />
      {loading && <LoadingShimmer count={6} />}
      {error && <ErrorState onRetry={() => load(genre)} />}
      {manga && !loading && (
        <div className="ams-seasonal-grid">
          {manga.map((m) => (
            <a
              key={m.id}
              href={m.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ams-seasonal-card"
            >
              <MediaCoverImage
                src={m.coverImage.large}
                alt={m.title.english || m.title.romaji}
                className="ams-seasonal-img"
              />
              <div className="ams-seasonal-info">
                <div className="ams-seasonal-title" dir="auto">
                  {m.title.english || m.title.romaji}
                </div>
                <div className="ams-seasonal-meta">
                  <span>{m.format || "MANGA"}</span>
                  {m.averageScore != null && (
                    <span className="ams-inline-rating">
                      <span aria-hidden="true">·</span>
                      <Star size={11} className="ams-star-ico" aria-hidden="true" />
                      <span>{(m.averageScore / 10).toFixed(1)}</span>
                    </span>
                  )}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
