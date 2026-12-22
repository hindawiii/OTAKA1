import { ArrowUpLeft, Music, Newspaper, Route } from "lucide-react";
import {
  buildThemeSearchLinks,
  type AniMedia,
  type AniNewsItem,
  type AniThemesResult,
  type WatchOrderStep,
} from "@/lib/anilist";
import { useI18n } from "@/lib/i18n";

export function DetailThemesSection({
  themes,
  loading,
  displayTitle,
}: {
  themes: AniThemesResult;
  loading: boolean;
  displayTitle: string;
}) {
  const { dict } = useI18n();
  const ad = dict.anime.detail;

  if (!loading && themes.openings.length === 0 && themes.endings.length === 0) {
    return null;
  }

  return (
    <section className="ams-detail-section">
      <div className="ams-detail-sec-head">
        <h3 className="ams-detail-sec-title">
          <Music size={16} className="ams-ico-purple" aria-hidden="true" />
          <span>{ad.themesTitle}</span>
        </h3>
        <span className="ams-detail-sec-note">{loading ? ad.themesLoading : ad.themesNote}</span>
      </div>
      {loading ? (
        <div className="ams-themes-skeleton" role="status" aria-label={ad.themesLoading}>
          <div className="ams-themes-skel-row" />
          <div className="ams-themes-skel-row" />
        </div>
      ) : (
        <div className="ams-themes-groups">
          {themes.openings.length > 0 && (
            <div className="ams-themes-group">
              <div className="ams-themes-sublabel">{ad.openingsLabel}</div>
              <div className="ams-themes-list">
                {themes.openings.map((raw, idx) => {
                  const { label, youtubeUrl, spotifyUrl } = buildThemeSearchLinks(
                    raw,
                    displayTitle,
                  );
                  return (
                    <div key={`op-${idx}`} className="ams-theme-row">
                      <span className="ams-theme-title" dir="auto">
                        {label}
                      </span>
                      <div className="ams-theme-links">
                        <a
                          href={youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ams-theme-link-btn"
                          aria-label={`${ad.searchYoutubeAria}: ${label}`}
                        >
                          YouTube
                        </a>
                        <a
                          href={spotifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ams-theme-link-btn"
                          aria-label={`${ad.searchSpotifyAria}: ${label}`}
                        >
                          Spotify
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {themes.endings.length > 0 && (
            <div className="ams-themes-group">
              <div className="ams-themes-sublabel">{ad.endingsLabel}</div>
              <div className="ams-themes-list">
                {themes.endings.map((raw, idx) => {
                  const { label, youtubeUrl, spotifyUrl } = buildThemeSearchLinks(
                    raw,
                    displayTitle,
                  );
                  return (
                    <div key={`ed-${idx}`} className="ams-theme-row">
                      <span className="ams-theme-title" dir="auto">
                        {label}
                      </span>
                      <div className="ams-theme-links">
                        <a
                          href={youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ams-theme-link-btn"
                          aria-label={`${ad.searchYoutubeAria}: ${label}`}
                        >
                          YouTube
                        </a>
                        <a
                          href={spotifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ams-theme-link-btn"
                          aria-label={`${ad.searchSpotifyAria}: ${label}`}
                        >
                          Spotify
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function DetailWatchOrderSection({
  steps,
  onSelectMedia,
}: {
  steps: WatchOrderStep[];
  onSelectMedia: (media: AniMedia) => void;
}) {
  const { dict } = useI18n();
  const ad = dict.anime.detail;

  if (steps.length === 0) return null;

  return (
    <section className="ams-detail-section">
      <h3 className="ams-detail-sec-title">
        <Route size={16} className="ams-ico-accent" aria-hidden="true" />
        <span>{ad.watchOrderTitle}</span>
      </h3>
      <div className="ams-watch-order-rail otk-scroll-rail">
        {steps.map((step) => {
          const roleLabel =
            step.role === "prequel"
              ? ad.watchOrderPrequel
              : step.role === "sequel"
                ? ad.watchOrderSequel
                : ad.watchOrderCurrent;
          if (step.role === "current" || !step.media) {
            return (
              <div key={`wo-${step.id}`} className="ams-wo-step current">
                <span className="ams-wo-role">{roleLabel}</span>
                <span className="ams-wo-title">
                  <bdi>{step.title}</bdi>
                </span>
              </div>
            );
          }
          return (
            <button
              key={`wo-${step.id}`}
              type="button"
              className="ams-wo-step"
              onClick={() => onSelectMedia(step.media!)}
            >
              <span className="ams-wo-role">{roleLabel}</span>
              <span className="ams-wo-title">
                <bdi>{step.title}</bdi>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function DetailNewsSection({ items, loading }: { items: AniNewsItem[]; loading: boolean }) {
  const { locale, dict } = useI18n();
  const ad = dict.anime.detail;

  if (!loading && items.length === 0) return null;

  return (
    <section className="ams-detail-section">
      <div className="ams-detail-sec-head">
        <h3 className="ams-detail-sec-title">
          <Newspaper size={16} className="ams-ico-sky" aria-hidden="true" />
          <span>{ad.newsTitle}</span>
        </h3>
        <span className="ams-detail-sec-note">{loading ? ad.newsLoading : ad.newsNote}</span>
      </div>
      {loading ? (
        <div className="ams-themes-skeleton" role="status" aria-label={ad.newsLoading}>
          <div className="ams-themes-skel-row" />
        </div>
      ) : (
        <div className="ams-detail-news-list">
          {items.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ams-detail-news-item"
            >
              <div className="ams-detail-news-content">
                <span className="ams-detail-news-title">
                  <bdi>{item.title}</bdi>
                </span>
                {item.date && (
                  <span className="ams-detail-news-meta ams-tabular">
                    {new Date(item.date).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                    {item.author ? ` · ${item.author}` : ""}
                  </span>
                )}
              </div>
              <ArrowUpLeft size={14} className="ams-ext-arrow ogd-rtl-flip" aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
