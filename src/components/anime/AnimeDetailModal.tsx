import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowUpLeft,
  Award,
  Bookmark,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  ChevronLeft,
  Film,
  GitBranch,
  Languages,
  Loader2,
  Play,
  Plus,
  Sparkles,
  Star,
  Tv,
  Users,
  Volume2,
  X,
} from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { useUserLists } from "@/hooks/useUserLists";
import { translateText } from "@/lib/ai.functions";
import {
  buildWatchOrderChain,
  fetchAnimeNews,
  fetchAnimeThemes,
  fetchMediaDetails,
  formatStreamingEpisodeTitle,
  getMediaFormatLabel,
  getMediaOriginLabel,
  getMediaStatusLabel,
  getOfficialTrailerEmbedUrl,
  getOfficialTrailerThumbnail,
  getPlatformDisplayName,
  getTopRankingLabel,
  isSafeExternalUrl,
  localizeAnimeGenres,
  localizeRelationType,
  localizeSeason,
  localizeStaffRole,
  localizeSynopsisSourceNote,
  searchMediaByTitle,
  sortOfficialLinks,
  sortRelationsByPriority,
  stripHtmlDescription,
  type AniCharacterEdge,
  type AniMedia,
  type AniMediaDetail,
  type AniNewsItem,
  type AniThemesResult,
} from "@/lib/anilist";
import { interpolate, useI18n } from "@/lib/i18n";
import {
  AnimeSelectSheet,
  CountdownTimer,
  ExternalButton,
  MediaCoverImage,
  TrailerBackdropImage,
} from "./AnimeShared";
import { DetailCharacterSheet } from "./DetailCharacterSheet";
import {
  DetailNewsSection,
  DetailThemesSection,
  DetailWatchOrderSection,
} from "./DetailMediaExtras";
import { isLatinDominant } from "./anime-utils";

export interface AnimeDetailModalProps {
  media?: AniMedia | null;
  lookupTitle?: string;
  fallbackCover?: string;
  onClose: () => void;
  onSelectStudio?: (studioName: string) => void;
}

type ModalNavEntry = {
  media?: AniMedia | null;
  lookupTitle?: string;
  fallbackCover?: string;
};

const SYNOPSIS_MEM_CACHE = new Map<string, string>();
const SYNOPSIS_STORAGE_PREFIX = "otk_ani_syn_v1:";

function readCachedSynopsis(cacheKey: string): string | null {
  const mem = SYNOPSIS_MEM_CACHE.get(cacheKey);
  if (mem) return mem;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${SYNOPSIS_STORAGE_PREFIX}${cacheKey}`);
    if (raw) {
      SYNOPSIS_MEM_CACHE.set(cacheKey, raw);
      return raw;
    }
  } catch {
    /* ignore storage errors */
  }
  return null;
}

function writeCachedSynopsis(cacheKey: string, value: string): void {
  SYNOPSIS_MEM_CACHE.set(cacheKey, value);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${SYNOPSIS_STORAGE_PREFIX}${cacheKey}`, value);
  } catch {
    /* ignore quota errors */
  }
}

export default function AnimeDetailModal({
  media,
  lookupTitle,
  fallbackCover,
  onClose,
  onSelectStudio,
}: AnimeDetailModalProps) {
  const { locale, dict } = useI18n();
  const ad = dict.anime.detail;
  const at = dict.anime.tracking;
  const { items, upsert, updateProgress, setStatus, setScore, setNote } = useUserLists();
  const translateSrv = useServerFn(translateText);
  const cardScrollRef = useRef<HTMLDivElement>(null);

  const [navStack, setNavStack] = useState<ModalNavEntry[]>([
    { media, lookupTitle, fallbackCover },
  ]);

  useEffect(() => {
    setNavStack([{ media, lookupTitle, fallbackCover }]);
  }, [media, lookupTitle, fallbackCover]);

  const currentTarget = navStack[navStack.length - 1] ?? { media, lookupTitle, fallbackCover };
  const canGoBack = navStack.length > 1;

  const pushTarget = (nextMedia: AniMedia) => {
    setNavStack((prev) => [
      ...prev,
      {
        media: nextMedia,
        lookupTitle: nextMedia.title.english || nextMedia.title.romaji,
        fallbackCover: nextMedia.coverImage?.large || "",
      },
    ]);
    cardScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const popTarget = () => {
    setNavStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    cardScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const [detail, setDetail] = useState<AniMediaDetail | null>(currentTarget.media ?? null);
  const [loading, setLoading] = useState(true);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const [translatedSynopsis, setTranslatedSynopsis] = useState<string | null>(null);
  const [translatingSynopsis, setTranslatingSynopsis] = useState(false);
  const [showOriginalSynopsis, setShowOriginalSynopsis] = useState(false);
  const [themes, setThemes] = useState<AniThemesResult>({ openings: [], endings: [] });
  const [themesLoading, setThemesLoading] = useState(false);
  const [newsItems, setNewsItems] = useState<AniNewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [selectedChar, setSelectedChar] = useState<AniCharacterEdge | null>(null);

  useScrollLock(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedChar) setSelectedChar(null);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, selectedChar]);

  useEffect(() => {
    let active = true;
    const targetMedia = currentTarget.media ?? null;
    const targetTitle = currentTarget.lookupTitle;

    setLoading(true);
    setTrailerOpen(false);
    setDetail(targetMedia);
    setTranslatedSynopsis(null);
    setShowOriginalSynopsis(false);
    setThemes({ openings: [], endings: [] });
    setNewsItems([]);
    setSelectedChar(null);

    const resolve = async () => {
      const hasValidAnilistId = Boolean(
        targetMedia?.id && targetMedia.id > 0 && targetMedia.id < 10_000_000,
      );
      const res = hasValidAnilistId
        ? await fetchMediaDetails(targetMedia!.id)
        : targetTitle
          ? await searchMediaByTitle(targetTitle)
          : null;
      if (active && res) {
        setDetail(res);
      }
    };

    void resolve().finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [currentTarget.media, currentTarget.lookupTitle]);

  const synopsis = useMemo(() => stripHtmlDescription(detail?.description), [detail?.description]);

  useEffect(() => {
    if (locale !== "ar" || !synopsis || !detail?.id) {
      setTranslatedSynopsis(null);
      setTranslatingSynopsis(false);
      return;
    }

    const cacheKey = `${detail.id}:ar`;
    const cached = readCachedSynopsis(cacheKey);
    if (cached) {
      setTranslatedSynopsis(cached);
      setTranslatingSynopsis(false);
      return;
    }

    let cancelled = false;
    setTranslatingSynopsis(true);

    translateSrv({
      data: {
        text: synopsis.slice(0, 3600),
        target: "ar",
        locale: "ar",
      },
    })
      .then((res) => {
        if (cancelled) return;
        const clean = res?.translated?.trim();
        if (clean && !res.error && clean !== synopsis.slice(0, 3600).trim()) {
          writeCachedSynopsis(cacheKey, clean);
          setTranslatedSynopsis(clean);
        }
      })
      .catch(() => {
        /* keep original synopsis gracefully if AI translation fails or unavailable */
      })
      .finally(() => {
        if (!cancelled) setTranslatingSynopsis(false);
      });

    return () => {
      cancelled = true;
    };
  }, [locale, synopsis, detail?.id, translateSrv]);

  const displayTitle =
    detail?.title.english || detail?.title.romaji || currentTarget.lookupTitle || "Anime";
  const nativeTitle = detail?.title.native || null;
  const heroCover = detail?.coverImage?.large || currentTarget.fallbackCover || "";
  const heroBanner = detail?.bannerImage || heroCover;

  const speakJapaneseTitle = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ja-JP";
      utterance.rate = 0.92;
      window.speechSynthesis.speak(utterance);
    } catch {
      /* ignore browser speech errors */
    }
  };

  const trailerEmbed = useMemo(
    () => getOfficialTrailerEmbedUrl(detail?.trailer),
    [detail?.trailer],
  );
  const trailerThumb = useMemo(
    () => getOfficialTrailerThumbnail(detail?.trailer) || heroBanner,
    [detail?.trailer, heroBanner],
  );

  const safeEpisodes = useMemo(
    () => (detail?.streamingEpisodes ?? []).filter((ep) => isSafeExternalUrl(ep.url)).slice(0, 8),
    [detail?.streamingEpisodes],
  );

  const safeLinks = useMemo(
    () => sortOfficialLinks(detail?.externalLinks).slice(0, 6),
    [detail?.externalLinks],
  );

  const studioNames = useMemo(() => {
    const nodes = detail?.studios?.nodes ?? [];
    const mainStudios = nodes.filter((n) => n.isAnimationStudio !== false).map((n) => n.name);
    return (mainStudios.length ? mainStudios : nodes.map((n) => n.name)).slice(0, 2);
  }, [detail?.studios]);

  const formatLabel = getMediaFormatLabel(detail?.format, locale);
  const originLabel = getMediaOriginLabel(detail?.countryOfOrigin, detail?.format, locale);
  const statusLabel = detail?.status ? getMediaStatusLabel(detail.status, locale) : null;
  const seasonLabel = localizeSeason(detail?.season, detail?.seasonYear, locale);
  const topRankingLabel = getTopRankingLabel(detail?.rankings, locale);
  const localizedGenres = useMemo(
    () => localizeAnimeGenres(detail?.genres, locale),
    [detail?.genres, locale],
  );

  const metaParts: string[] = [];
  if (formatLabel) metaParts.push(formatLabel);
  if (detail?.episodes) metaParts.push(`${detail.episodes} ${ad.episodesUnit}`);
  else if (detail?.chapters) metaParts.push(`${detail.chapters} ${ad.chaptersUnit}`);
  if (detail?.duration && detail.type !== "MANGA") {
    metaParts.push(`${detail.duration} ${ad.durationUnit}`);
  }
  if (seasonLabel) metaParts.push(seasonLabel);
  if (originLabel && originLabel !== formatLabel && originLabel !== detail?.format) {
    metaParts.push(originLabel);
  }
  if (statusLabel) metaParts.push(statusLabel);
  if (studioNames.length > 0) metaParts.push(studioNames.join(" / "));

  const savedItem = useMemo(() => {
    const normTitle = displayTitle.trim().toLowerCase();
    return items.find(
      (it) =>
        (detail?.id != null && it.id === detail.id) || it.title.trim().toLowerCase() === normTitle,
    );
  }, [items, detail?.id, displayTitle]);

  const statusOptions = useMemo(
    () =>
      [
        { value: "watching", label: at.statuses.watching },
        { value: "planned", label: at.statuses.planned },
        { value: "completed", label: at.statuses.completed },
        { value: "dropped", label: at.statuses.dropped },
      ] as const,
    [at.statuses.completed, at.statuses.dropped, at.statuses.planned, at.statuses.watching],
  );

  const scoreOptions = useMemo(
    () => [
      { value: "", label: at.scoreUnrated },
      ...[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => ({
        value: String(n),
        label: `\u2066★ ${n} / 10\u2069`,
      })),
    ],
    [at.scoreUnrated],
  );

  useEffect(() => {
    setNoteDraft(savedItem?.note ?? "");
  }, [savedItem?.id, savedItem?.note]);

  useEffect(() => {
    const malId = detail?.idMal;
    if (!malId || detail?.type === "MANGA") {
      setThemes({ openings: [], endings: [] });
      setThemesLoading(false);
      setNewsItems([]);
      setNewsLoading(false);
      return;
    }
    let cancelled = false;
    setThemesLoading(true);
    setNewsLoading(true);
    fetchAnimeThemes(malId)
      .then((res) => {
        if (!cancelled) setThemes(res);
      })
      .finally(() => {
        if (!cancelled) setThemesLoading(false);
      });
    fetchAnimeNews(malId)
      .then((res) => {
        if (!cancelled) setNewsItems(res);
      })
      .finally(() => {
        if (!cancelled) setNewsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [detail?.idMal, detail?.type]);

  const characters = detail?.characters?.edges ?? [];
  const staffEdges = detail?.staff?.edges ?? [];
  const relationEdges = useMemo(
    () => sortRelationsByPriority(detail?.relations?.edges).slice(0, 10),
    [detail?.relations?.edges],
  );
  const watchOrderChain = useMemo(
    () =>
      detail?.id
        ? buildWatchOrderChain(
            { id: detail.id, title: displayTitle, format: detail.format },
            detail?.relations?.edges,
          )
        : [],
    [detail?.id, detail?.format, detail?.relations?.edges, displayTitle],
  );
  const recommendationItems = (detail?.recommendations?.nodes ?? [])
    .map((node) => node.mediaRecommendation)
    .filter((rec): rec is AniMedia => Boolean(rec?.id))
    .slice(0, 6);

  const rawActiveSynopsis =
    locale === "ar" && translatedSynopsis && !showOriginalSynopsis ? translatedSynopsis : synopsis;
  const activeSynopsisText =
    locale === "ar" && translatedSynopsis && !showOriginalSynopsis
      ? localizeSynopsisSourceNote(rawActiveSynopsis, locale)
      : rawActiveSynopsis;

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="ams-modal ams-root"
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
      onClick={onClose}
    >
      <div ref={cardScrollRef} className="ams-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Sticky Top Bar so back & close stay accessible across all scroll positions */}
        <div className="ams-detail-topbar">
          {canGoBack && (
            <button type="button" className="ams-detail-back-btn" onClick={popTarget}>
              <ChevronLeft size={16} className="ogd-rtl-flip" aria-hidden="true" />
              <span>{ad.backBtn}</span>
            </button>
          )}
          <span className="ams-detail-topbar-title" dir="auto">
            {displayTitle}
          </span>
          <button
            type="button"
            className="ams-modal-close ams-modal-close-sticky"
            onClick={onClose}
            aria-label={ad.closeAria}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Hero Visual Banner + Cover Lockup */}
        <div className="ams-detail-hero">
          {heroBanner ? (
            <img
              src={heroBanner}
              alt={displayTitle}
              className="ams-detail-banner-img"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="ams-detail-banner-fallback" aria-hidden="true" />
          )}
          <div className="ams-detail-banner-scrim" aria-hidden="true" />

          <div className="ams-detail-hero-inner">
            <MediaCoverImage
              src={heroCover}
              alt={displayTitle}
              fallbackLabel={displayTitle}
              className="ams-detail-poster"
            />

            <div className="ams-detail-head-text">
              {metaParts.length > 0 && (
                <div className="ams-detail-kicker ams-tabular">
                  {metaParts.map((part, idx) => {
                    const isStudioChip =
                      Boolean(onSelectStudio) &&
                      studioNames.length > 0 &&
                      part === studioNames.join(" / ");
                    if (isStudioChip) {
                      return (
                        <button
                          key={`${part}-${idx}`}
                          type="button"
                          className="ams-detail-meta-chip ams-detail-studio-link"
                          onClick={() => onSelectStudio!(studioNames[0])}
                          aria-label={`${ad.browseStudioAria} ${studioNames[0]}`}
                        >
                          <Building2 size={11} aria-hidden="true" />
                          <bdi>{part}</bdi>
                        </button>
                      );
                    }
                    return (
                      <span key={`${part}-${idx}`} className="ams-detail-meta-chip">
                        <bdi>{part}</bdi>
                      </span>
                    );
                  })}
                </div>
              )}
              <div className="ams-detail-title-row">
                <h2 className="ams-detail-title">
                  <bdi>{displayTitle}</bdi>
                </h2>
                {nativeTitle && nativeTitle === displayTitle && (
                  <button
                    type="button"
                    className="ams-detail-speak-btn"
                    onClick={() => speakJapaneseTitle(nativeTitle)}
                    aria-label={ad.listenTitleAria}
                    title={ad.listenTitleAria}
                  >
                    <Volume2 size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
              {nativeTitle && nativeTitle !== displayTitle && (
                <div className="ams-detail-native-row">
                  <span className="ams-detail-native" lang="ja" dir="auto">
                    {nativeTitle}
                  </span>
                  <button
                    type="button"
                    className="ams-detail-speak-btn"
                    onClick={() => speakJapaneseTitle(nativeTitle)}
                    aria-label={ad.listenTitleAria}
                    title={ad.listenTitleAria}
                  >
                    <Volume2 size={14} aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="ams-detail-stats-line ams-tabular">
                {detail?.averageScore != null && (
                  <span className="ams-inline-rating" dir="ltr">
                    <Star size={14} className="ams-star-ico" aria-hidden="true" />
                    <span>{(detail.averageScore / 10).toFixed(1)} / 10</span>
                  </span>
                )}
                {topRankingLabel && (
                  <span className="ams-detail-rank-note">
                    <Award size={12} aria-hidden="true" />
                    <span>{topRankingLabel}</span>
                  </span>
                )}
                {localizedGenres.length > 0 && (
                  <span className="ams-detail-genres">
                    {localizedGenres.slice(0, 4).join(" · ")}
                  </span>
                )}
              </div>

              {detail?.nextAiringEpisode && (
                <div className="ams-detail-airing-wrap">
                  <div className="ams-detail-airing ams-tabular">
                    <CalendarClock size={14} aria-hidden="true" />
                    <span>
                      {interpolate(ad.nextEpisodeLabel, {
                        ep: detail.nextAiringEpisode.episode,
                      })}{" "}
                    </span>
                    <CountdownTimer seconds={detail.nextAiringEpisode.timeUntilAiring} />
                  </div>
                  {detail.episodes != null &&
                    detail.episodes > 0 &&
                    (() => {
                      const aired = Math.min(
                        detail.episodes,
                        Math.max(0, detail.nextAiringEpisode.episode - 1),
                      );
                      const pct = Math.min(100, Math.round((aired / detail.episodes) * 100));
                      return (
                        <div className="ams-airing-progress">
                          <div className="ams-airing-progress-meta ams-tabular">
                            <span>
                              {interpolate(ad.airingProgressLabel, {
                                aired,
                                total: detail.episodes,
                              })}
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div
                            className="ams-airing-progress-track"
                            role="progressbar"
                            aria-valuenow={aired}
                            aria-valuemin={0}
                            aria-valuemax={detail.episodes}
                            aria-label={interpolate(ad.airingProgressLabel, {
                              aired,
                              total: detail.episodes,
                            })}
                          >
                            <div
                              className="ams-airing-progress-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Scroll Body */}
        <div className="ams-modal-body ams-detail-body">
          {/* Action & Watchlist Controls — Compact 2-Row Saved Layout */}
          <div className="ams-detail-actions-bar">
            {savedItem ? (
              <div className="ams-detail-saved-controls">
                <div className="ams-detail-saved-head">
                  <span className="ams-detail-saved-label">
                    <Check size={14} aria-hidden="true" />
                    <span>{ad.inList}</span>
                  </span>
                  {isSafeExternalUrl(detail?.siteUrl) && (
                    <ExternalButton href={detail.siteUrl} variant="ghost">
                      {ad.anilistBtn}
                    </ExternalButton>
                  )}
                </div>
                <div className="ams-detail-saved-row">
                  <div className="ams-tracking-actions ams-detail-stepper">
                    <button
                      type="button"
                      onClick={() => updateProgress(savedItem.id, -1)}
                      aria-label={
                        savedItem.type === "MANGA" ? at.decChapterAria : at.decEpisodeAria
                      }
                    >
                      −
                    </button>
                    <span className="ams-detail-progress ams-tabular">
                      {savedItem.progress}
                      {savedItem.total ? `/${savedItem.total}` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateProgress(savedItem.id, +1)}
                      aria-label={
                        savedItem.type === "MANGA" ? at.incChapterAria : at.incEpisodeAria
                      }
                    >
                      +
                    </button>
                  </div>
                  <AnimeSelectSheet
                    value={savedItem.status}
                    options={statusOptions}
                    onChange={(next) => setStatus(savedItem.id, next)}
                    sheetTitle={at.statusSelectAria}
                    ariaLabel={at.statusSelectAria}
                    className="ams-detail-compact-select"
                  />
                  <AnimeSelectSheet
                    value={savedItem.score != null ? String(savedItem.score) : ""}
                    options={scoreOptions}
                    onChange={(val) => setScore(savedItem.id, val ? Number(val) : null)}
                    sheetTitle={ad.personalScoreLabel}
                    ariaLabel={ad.personalScoreLabel}
                    className="ams-detail-compact-select ams-tracking-score-trigger"
                    layout="grid"
                  />
                </div>
                <input
                  className="ams-tracking-note-input ams-detail-note-full"
                  value={noteDraft}
                  maxLength={240}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  onBlur={() => {
                    if ((savedItem.note ?? "") !== noteDraft.trim()) {
                      setNote(savedItem.id, noteDraft);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.currentTarget.blur();
                    }
                  }}
                  placeholder={ad.personalNotePlaceholder}
                  aria-label={ad.personalNoteAria}
                />
              </div>
            ) : (
              <>
                <button
                  type="button"
                  className="ams-ext-btn ams-ext-primary"
                  onClick={() =>
                    upsert({
                      id: detail?.id ?? Date.now(),
                      title: displayTitle,
                      cover: heroCover,
                      status: "planned",
                      progress: 0,
                      total: detail?.episodes ?? detail?.chapters ?? null,
                      score: null,
                      type: detail?.type,
                      genres: detail?.genres,
                      siteUrl: detail?.siteUrl,
                    })
                  }
                >
                  <Plus size={16} aria-hidden="true" />
                  <span>{ad.addToList}</span>
                </button>
                {isSafeExternalUrl(detail?.siteUrl) && (
                  <ExternalButton href={detail.siteUrl} variant="ghost">
                    {ad.anilistBtn}
                  </ExternalButton>
                )}
              </>
            )}
          </div>

          {loading && !detail?.description && !trailerEmbed && characters.length === 0 && (
            <div className="ams-detail-loading" role="status">
              <Loader2 size={16} className="ams-spin" aria-hidden="true" />
              <span>{ad.loading}</span>
            </div>
          )}

          {/* Synopsis with Auto Arabic Translation */}
          <section className="ams-detail-section">
            <div className="ams-detail-sec-head">
              <h3 className="ams-detail-sec-title">
                <Bookmark size={16} className="ams-ico-accent" aria-hidden="true" />
                <span>{ad.synopsisTitle}</span>
              </h3>
              {translatingSynopsis && (
                <span className="ams-detail-sec-note ams-detail-loading">
                  <Loader2 size={13} className="ams-spin" aria-hidden="true" />
                  <span>{ad.translatingSynopsis}</span>
                </span>
              )}
              {!translatingSynopsis && locale === "ar" && translatedSynopsis && (
                <button
                  type="button"
                  className="ams-detail-syn-toggle"
                  onClick={() => setShowOriginalSynopsis((v) => !v)}
                >
                  <Languages size={13} aria-hidden="true" />
                  <span>{showOriginalSynopsis ? ad.showTranslatedBtn : ad.showOriginalBtn}</span>
                </button>
              )}
            </div>
            <p className="ams-detail-synopsis" dir="auto">
              {activeSynopsisText || ad.noSynopsis}
            </p>
          </section>

          {/* Official Embedded YouTube Trailer (Privacy-Enhanced No-Cookie Embed) */}
          {trailerEmbed && (
            <section className="ams-detail-section">
              <div className="ams-detail-sec-head">
                <h3 className="ams-detail-sec-title">
                  <Film size={16} className="ams-ico-gold" aria-hidden="true" />
                  <span>{ad.trailerTitle}</span>
                </h3>
                <span className="ams-detail-sec-note">{ad.trailerNote}</span>
              </div>

              <div className="ams-yt-frame">
                {trailerOpen ? (
                  <iframe
                    src={`${trailerEmbed}&autoplay=1`}
                    title={displayTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    className="ams-yt-facade"
                    onClick={() => setTrailerOpen(true)}
                    aria-label={ad.playTrailer}
                  >
                    <TrailerBackdropImage
                      candidates={[trailerThumb, heroBanner, heroCover]}
                      className="ams-detail-trailer-bg"
                    />
                    <div className="ams-yt-facade-glow" aria-hidden="true" />
                    <span className="ams-yt-play-btn" aria-hidden="true">
                      <Play size={24} fill="currentColor" />
                    </span>
                    <span className="ams-yt-facade-title">{ad.playTrailer}</span>
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Licensed Streaming Episodes */}
          {safeEpisodes.length > 0 && (
            <section className="ams-detail-section">
              <div className="ams-detail-sec-head">
                <h3 className="ams-detail-sec-title">
                  <Tv size={16} className="ams-ico-sky" aria-hidden="true" />
                  <span>{ad.streamingTitle}</span>
                </h3>
                <span className="ams-detail-sec-note">{ad.streamingNote}</span>
              </div>

              <div className="ams-detail-episodes-carousel otk-scroll-rail">
                {safeEpisodes.map((ep, idx) => {
                  const formatted = formatStreamingEpisodeTitle(ep.title, idx, locale);
                  const sepIdx = formatted.indexOf(" · ");
                  const epBadge = sepIdx > 0 ? formatted.slice(0, sepIdx).trim() : null;
                  const epName = sepIdx > 0 ? formatted.slice(sepIdx + 3).trim() : formatted;
                  return (
                    <a
                      key={`${ep.url}-${idx}`}
                      href={ep.url!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ams-detail-ep-card ams-detail-ep-slide"
                    >
                      {isSafeExternalUrl(ep.thumbnail) && (
                        <img
                          src={ep.thumbnail}
                          alt=""
                          className="ams-detail-ep-thumb"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div className="ams-detail-ep-info">
                        <div className="ams-detail-ep-head">
                          {epBadge && (
                            <span className="ams-detail-ep-badge ams-tabular">{epBadge}</span>
                          )}
                          {ep.site && <span className="ams-detail-ep-site">{ep.site}</span>}
                        </div>
                        <span
                          className={`ams-detail-ep-title ${isLatinDominant(epName) ? "ams-title-latin" : ""}`}
                          dir={isLatinDominant(epName) ? "ltr" : "auto"}
                        >
                          {epName}
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          {/* Opening & Ending Themes (Real Jikan / MyAnimeList Data) */}
          {detail?.type !== "MANGA" && (
            <DetailThemesSection
              themes={themes}
              loading={themesLoading}
              displayTitle={displayTitle}
            />
          )}

          {/* Official Platform External Links — Smart Balanced 2-Column Mobile Grid */}
          {safeLinks.length > 0 && (
            <section className="ams-detail-section">
              <h3 className="ams-detail-sec-title">{ad.officialLinksTitle}</h3>
              <div className="ams-detail-links-grid">
                {safeLinks.map((link, idx) => (
                  <a
                    key={link.id ?? `${link.site}-${idx}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ams-detail-link-tile"
                  >
                    <span className="ams-detail-link-label" dir="ltr">
                      {getPlatformDisplayName(link.site)}
                    </span>
                    <ArrowUpLeft
                      size={14}
                      className="ams-ext-arrow ogd-rtl-flip"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Staff & Creators */}
          {staffEdges.length > 0 && (
            <section className="ams-detail-section">
              <h3 className="ams-detail-sec-title">
                <Briefcase size={16} className="ams-ico-sky" aria-hidden="true" />
                <span>{ad.staffTitle}</span>
              </h3>
              <div className="ams-detail-staff-carousel otk-scroll-rail">
                {staffEdges.map((edge) => (
                  <div key={edge.id} className="ams-detail-staff-card-v">
                    <MediaCoverImage
                      src={edge.node.image?.medium}
                      alt={edge.node.name.full}
                      fallbackLabel={edge.node.name.full}
                      className="ams-detail-staff-avatar"
                    />
                    <div
                      className={`ams-detail-staff-name ${isLatinDominant(edge.node.name.full) ? "ams-title-latin" : ""}`}
                      dir="auto"
                    >
                      {edge.node.name.full}
                    </div>
                    <div className="ams-detail-staff-role">
                      {localizeStaffRole(edge.role, locale)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Characters & Japanese Voice Cast */}
          {characters.length > 0 && (
            <section className="ams-detail-section">
              <h3 className="ams-detail-sec-title">
                <Users size={16} className="ams-ico-purple" aria-hidden="true" />
                <span>{ad.charactersTitle}</span>
              </h3>

              <div className="ams-detail-char-grid">
                {characters.map((edge) => {
                  const va = edge.voiceActors?.[0];
                  const roleText = edge.role === "MAIN" ? ad.roleMain : ad.roleSupporting;
                  return (
                    <button
                      key={edge.id}
                      type="button"
                      className="ams-detail-char-card ams-detail-char-btn"
                      onClick={() => setSelectedChar(edge)}
                    >
                      <MediaCoverImage
                        src={edge.node.image?.large || edge.node.image?.medium}
                        alt={edge.node.name.full}
                        fallbackLabel={edge.node.name.full}
                        className="ams-detail-char-img"
                      />
                      <div className="ams-detail-char-meta">
                        <div className="ams-detail-char-name" dir="auto">
                          {edge.node.name.full}
                        </div>
                        <div className="ams-detail-char-role">
                          {roleText}
                          {va ? ` · ${ad.voiceActorPrefix} ${va.name.full}` : ""}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Watch Order Guide (Prequel → Current → Sequel) */}
          <DetailWatchOrderSection steps={watchOrderChain} onSelectMedia={pushTarget} />

          {/* Latest Verified News (Jikan / MyAnimeList) */}
          {detail?.type !== "MANGA" && (
            <DetailNewsSection items={newsItems} loading={newsLoading} />
          )}

          {/* Related Works (Sequels, Prequels, Source Manga — Seamless In-Modal Navigation) */}
          {relationEdges.length > 0 && (
            <section className="ams-detail-section">
              <h3 className="ams-detail-sec-title">
                <GitBranch size={16} className="ams-ico-green" aria-hidden="true" />
                <span>{ad.relationsTitle}</span>
              </h3>
              <div className="ams-detail-rel-carousel otk-scroll-rail">
                {relationEdges.map((rel) => {
                  const relTitle = rel.node.title.english || rel.node.title.romaji;
                  const relFmt = getMediaFormatLabel(rel.node.format, locale);
                  return (
                    <button
                      key={`rel-${rel.id}`}
                      type="button"
                      className="ams-detail-rel-card ams-detail-rel-slide"
                      onClick={() => pushTarget(rel.node)}
                    >
                      <MediaCoverImage
                        src={rel.node.coverImage?.large}
                        alt={relTitle}
                        fallbackLabel={relTitle}
                        className="ams-detail-rel-thumb"
                      />
                      <div className="ams-detail-rel-meta">
                        <span className="ams-detail-rel-badge">
                          {localizeRelationType(rel.relationType, locale)}
                        </span>
                        <span className="ams-detail-rel-title">
                          <bdi>{relTitle}</bdi>
                        </span>
                        {relFmt && <span className="ams-detail-rel-sub">{relFmt}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Similar Recommendations (Seamless In-Modal Navigation) */}
          {recommendationItems.length > 0 && (
            <section className="ams-detail-section">
              <h3 className="ams-detail-sec-title">
                <Sparkles size={16} className="ams-ico-gold" aria-hidden="true" />
                <span>{ad.recommendationsTitle}</span>
              </h3>
              <div className="ams-detail-rec-grid">
                {recommendationItems.map((rec) => {
                  const recTitle = rec.title.english || rec.title.romaji;
                  return (
                    <button
                      key={`rec-${rec.id}`}
                      type="button"
                      className="ams-detail-rec-card"
                      onClick={() => pushTarget(rec)}
                    >
                      <MediaCoverImage
                        src={rec.coverImage?.large}
                        alt={recTitle}
                        fallbackLabel={recTitle}
                        className="ams-detail-rec-poster"
                      />
                      <div className="ams-detail-rec-info">
                        <span className="ams-detail-rec-title" dir="auto">
                          {recTitle}
                        </span>
                        {rec.averageScore != null && (
                          <span className="ams-detail-rec-score" dir="ltr">
                            <Star size={11} className="ams-star-ico" aria-hidden="true" />
                            <span>{(rec.averageScore / 10).toFixed(1)}</span>
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      <DetailCharacterSheet
        selectedChar={selectedChar}
        onClose={() => setSelectedChar(null)}
        speakJapaneseTitle={speakJapaneseTitle}
      />
    </div>,
    document.body,
  );
}
