import { useEffect, useState } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { fetchTrendingAnime, type AniMedia } from "@/lib/anilist";
import { useI18n } from "@/lib/i18n";
import {
  SectionHeader,
  LoadingShimmer,
  ErrorState,
  ExternalButton,
  MediaCoverImage,
} from "./AnimeShared";

export default function GalleryTab() {
  const { dict } = useI18n();
  const ag = dict.anime.gallery;
  const [items, setItems] = useState<AniMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(false);
  const [active, setActive] = useState<AniMedia | null>(null);

  useScrollLock(Boolean(active));

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);

  const load = () => {
    setLoading(true);
    setErr(false);
    fetchTrendingAnime(24)
      .then((d) => setItems(d.filter((m) => m.bannerImage || m.coverImage?.large)))
      .catch(() => setErr(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<ImageIcon size={18} className="ams-ico-sky" />}
        title={ag.title}
        subtitle={ag.subtitle}
      />

      {loading && <LoadingShimmer count={9} />}
      {err && !loading && <ErrorState onRetry={load} />}

      {!loading && !err && (
        <div className="ams-gallery-grid">
          {items.map((m) => {
            const img = m.bannerImage || m.coverImage.large;
            const label = m.title.english || m.title.romaji;
            return (
              <button
                key={m.id}
                type="button"
                className="ams-gallery-item"
                onClick={() => setActive(m)}
                aria-label={label}
              >
                <MediaCoverImage src={img} alt={label} className="ams-gallery-img" />
                <span className="ams-gallery-caption" dir="auto">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {active && (
        <div
          className="ams-modal"
          role="dialog"
          aria-modal="true"
          aria-label={active.title.english || active.title.romaji}
          onClick={() => setActive(null)}
        >
          <div className="ams-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ams-modal-close"
              onClick={() => setActive(null)}
              aria-label={ag.closeAria}
            >
              <X size={16} />
            </button>
            <MediaCoverImage
              src={active.bannerImage || active.coverImage.large}
              alt={active.title.english || active.title.romaji}
              className="ams-modal-img"
            />
            <div className="ams-modal-body">
              <h3 dir="auto">{active.title.english || active.title.romaji}</h3>
              {active.title.native && (
                <p className="ams-modal-native" dir="auto">
                  {active.title.native}
                </p>
              )}
              <div className="ams-modal-actions">
                <ExternalButton href={active.bannerImage || active.coverImage.large}>
                  {ag.openOriginal}
                </ExternalButton>
                {active.siteUrl && (
                  <ExternalButton href={active.siteUrl} variant="ghost">
                    {ag.anilistPage}
                  </ExternalButton>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
