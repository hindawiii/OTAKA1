import { useEffect, useState } from "react";
import { Play, Search, Sparkles, Star, Tv } from "lucide-react";
import { fetchSeasonalAnime, type AniMedia } from "@/lib/anilist";
import { useI18n } from "@/lib/i18n";
import {
  SectionHeader,
  ExternalButton,
  LoadingShimmer,
  ErrorState,
  MediaCoverImage,
} from "./AnimeShared";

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

export default function WatchTab() {
  const { dict } = useI18n();
  const aw = dict.anime.watch;
  const [seasonal, setSeasonal] = useState<AniMedia[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [playerActive, setPlayerActive] = useState(false);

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

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<Tv size={18} className="ams-ico-accent" />}
        title={aw.museTitle}
        subtitle={aw.museSubtitle}
      />
      <div className="ams-yt-frame">
        {playerActive ? (
          <iframe
            src="https://www.youtube.com/embed/videoseries?list=PL3_dh4HFcbNuP4WlVCQQiKwTJjGLeF4yj&autoplay=1"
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

      <SectionHeader
        icon={<Sparkles size={18} className="ams-ico-gold" />}
        title={aw.seasonalTitle}
        subtitle={aw.seasonalSubtitle}
      />
      {loading && <LoadingShimmer count={6} />}
      {error && <ErrorState onRetry={load} />}
      {seasonal && (
        <div className="ams-seasonal-grid">
          {seasonal.map((m) => (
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
                  <span>
                    {m.format} · {m.episodes ?? "?"} {aw.episodesUnit}
                  </span>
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
