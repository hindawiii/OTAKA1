import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Heart, Image as ImageIcon, Search, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { fetchTrendingAnime, isSafeExternalUrl, type AniMedia } from "@/lib/anilist";
import { interpolate, useI18n } from "@/lib/i18n";
import AnimeDetailModal from "./AnimeDetailModal";
import {
  SectionHeader,
  LoadingShimmer,
  ErrorState,
  ExternalButton,
  MediaCoverImage,
} from "./AnimeShared";

const GALLERY_FAVS_KEY = "otk_gallery_favs_v1";

function loadSavedFavs(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GALLERY_FAVS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === "number") : [];
  } catch {
    return [];
  }
}

export default function GalleryTab() {
  const { dict } = useI18n();
  const ag = dict.anime.gallery;
  const [items, setItems] = useState<AniMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(false);
  const [search, setSearch] = useState("");
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [favIds, setFavIds] = useState<number[]>(loadSavedFavs);
  const [active, setActive] = useState<AniMedia | null>(null);
  const [detailTarget, setDetailTarget] = useState<AniMedia | null>(null);

  useScrollLock(Boolean(active) && !detailTarget);

  useEffect(() => {
    if (!active || detailTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, detailTarget]);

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

  const toggleFav = (id: number) => {
    setFavIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(GALLERY_FAVS_KEY, JSON.stringify(next));
      } catch {
        /* ignore quota errors */
      }
      return next;
    });
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((m) => {
      if (onlyFavs && !favIds.includes(m.id)) return false;
      if (!q) return true;
      return (
        m.title.romaji.toLowerCase().includes(q) ||
        (m.title.english || "").toLowerCase().includes(q) ||
        (m.title.native || "").toLowerCase().includes(q)
      );
    });
  }, [items, onlyFavs, favIds, search]);

  const favCountInItems = useMemo(
    () => items.filter((m) => favIds.includes(m.id)).length,
    [items, favIds],
  );

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<ImageIcon size={18} className="ams-ico-sky" />}
        title={ag.title}
        subtitle={ag.subtitle}
      />

      <div className="ams-gallery-toolbar">
        <div className="ams-quotes-search-wrap">
          <Search size={16} className="ams-quotes-search-ico" aria-hidden="true" />
          <input
            className="ams-search-input"
            placeholder={ag.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={ag.searchAria}
          />
          {search && (
            <button
              type="button"
              className="ams-quotes-search-clear"
              onClick={() => setSearch("")}
              aria-label={ag.clearSearchAria}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="ams-cat-bar ams-gallery-filter-bar" role="tablist" aria-label={ag.title}>
          <button
            type="button"
            role="tab"
            aria-selected={!onlyFavs}
            className={`ams-cat-pill ${!onlyFavs ? "active" : ""}`}
            onClick={() => setOnlyFavs(false)}
          >
            <span>{interpolate(ag.allCount, { count: items.length })}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={onlyFavs}
            className={`ams-cat-pill ${onlyFavs ? "active" : ""}`}
            onClick={() => setOnlyFavs(true)}
          >
            <Heart size={13} aria-hidden="true" />
            <span>{interpolate(ag.favoritesCount, { count: favCountInItems })}</span>
          </button>
        </div>
      </div>

      {loading && <LoadingShimmer count={9} />}
      {err && !loading && <ErrorState onRetry={load} />}

      {!loading && !err && filteredItems.length === 0 && (
        <div className="ams-coming">
          <div className="ams-coming-icon">
            <ImageIcon size={28} className="ams-ico-muted" aria-hidden="true" />
          </div>
          <h3>{ag.emptyTitle}</h3>
          <p>{ag.emptyDesc}</p>
          <button
            type="button"
            className="ams-ext-btn ams-ext-primary ams-empty-reset"
            onClick={() => {
              setSearch("");
              setOnlyFavs(false);
            }}
          >
            {ag.showAllBtn}
          </button>
        </div>
      )}

      {!loading && !err && filteredItems.length > 0 && (
        <div className="ams-gallery-grid">
          {filteredItems.map((m) => {
            const img = m.bannerImage || m.coverImage.large;
            const label = m.title.english || m.title.romaji;
            const isFav = favIds.includes(m.id);
            return (
              <div key={m.id} className="ams-gallery-card">
                <button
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
                <button
                  type="button"
                  className={`ams-gallery-fav-btn ${isFav ? "active" : ""}`}
                  aria-pressed={isFav}
                  aria-label={isFav ? ag.removeFavoriteAria : ag.addFavoriteAria}
                  onClick={() => toggleFav(m.id)}
                >
                  <Heart size={14} fill={isFav ? "currentColor" : "none"} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {active &&
        !detailTarget &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="ams-modal ams-root"
            role="dialog"
            aria-modal="true"
            aria-label={active.title.english || active.title.romaji}
            onClick={() => setActive(null)}
          >
            <div className="ams-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="ams-detail-topbar">
                <span className="ams-detail-topbar-title" dir="auto">
                  {active.title.english || active.title.romaji}
                </span>
                <button
                  type="button"
                  className="ams-modal-close ams-modal-close-sticky"
                  onClick={() => setActive(null)}
                  aria-label={ag.closeAria}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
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
                  <button
                    type="button"
                    className="ams-detail-trigger"
                    onClick={() => {
                      const target = active;
                      setActive(null);
                      setDetailTarget(target);
                    }}
                  >
                    <span>{ag.detailsBtn}</span>
                  </button>
                  <button
                    type="button"
                    className={`ams-quotes-saved-toggle ${favIds.includes(active.id) ? "active" : ""}`}
                    onClick={() => toggleFav(active.id)}
                  >
                    <Heart
                      size={15}
                      fill={favIds.includes(active.id) ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                    <span>{favIds.includes(active.id) ? ag.favoritedBtn : ag.favoriteBtn}</span>
                  </button>
                  {isSafeExternalUrl(active.bannerImage || active.coverImage.large) && (
                    <ExternalButton href={active.bannerImage || active.coverImage.large}>
                      {ag.openOriginal}
                    </ExternalButton>
                  )}
                  {active.siteUrl && (
                    <ExternalButton href={active.siteUrl} variant="ghost">
                      {ag.anilistPage}
                    </ExternalButton>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {detailTarget && (
        <AnimeDetailModal
          media={detailTarget}
          fallbackCover={detailTarget.coverImage.large}
          onClose={() => setDetailTarget(null)}
        />
      )}
    </div>
  );
}
