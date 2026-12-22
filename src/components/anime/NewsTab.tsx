import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpLeft,
  Building2,
  CalendarClock,
  CalendarDays,
  Check,
  Flame,
  Newspaper,
  Plus,
  Star,
} from "lucide-react";
import { useUserLists } from "@/hooks/useUserLists";
import {
  fetchAiringSchedule,
  fetchGlobalAnimeNews,
  fetchTrendingAnime,
  fetchWeeklyAiringSchedule,
  getMediaFormatLabel,
  isSafeExternalUrl,
  localizeAnimeGenres,
  type AniMedia,
  type GlobalAniNewsItem,
} from "@/lib/anilist";
import { interpolate, useI18n } from "@/lib/i18n";
import AnimeDetailModal from "./AnimeDetailModal";
import {
  CountdownTimer,
  ErrorState,
  LoadingShimmer,
  MediaCoverImage,
  SectionHeader,
} from "./AnimeShared";
import { isLatinDominant } from "./anime-utils";

const NEWS_SECTION_IDS = ["all", "airing", "schedule", "trending", "studios"] as const;
type NewsSectionFilter = (typeof NEWS_SECTION_IDS)[number];

const WEEKLY_FILTER_IDS = ["today", "tomorrow", "week", "mylist"] as const;
type WeeklyFilter = (typeof WEEKLY_FILTER_IDS)[number];

const STUDIO_ACCOUNTS = [
  { name: "MAPPA", mark: "MP", handle: "@MAPPA_Info", url: "https://x.com/MAPPA_Info" },
  { name: "Ufotable", mark: "UF", handle: "@ufotable", url: "https://x.com/ufotable" },
  { name: "WIT Studio", mark: "WT", handle: "@witstudio_jp", url: "https://x.com/witstudio_jp" },
  { name: "Bones", mark: "BN", handle: "@bones_official", url: "https://x.com/bones_official" },
  {
    name: "Toei Animation",
    mark: "TA",
    handle: "@toei_anime_PR",
    url: "https://x.com/toei_anime_PR",
  },
  {
    name: "MADHOUSE",
    mark: "MH",
    handle: "@madhouse_co_ltd",
    url: "https://x.com/madhouse_co_ltd",
  },
] as const;

function getLocalDayKey(tsMs: number): string {
  const d = new Date(tsMs);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getMainStudioName(m: AniMedia): string | null {
  const nodes = m.studios?.nodes ?? [];
  const main = nodes.find((n) => n.isAnimationStudio !== false);
  return main?.name ?? nodes[0]?.name ?? null;
}

export default function NewsTab({
  onSelectStudio,
}: {
  onSelectStudio?: (studioName: string) => void;
} = {}) {
  const { locale, dict } = useI18n();
  const an = dict.anime.news;
  const { items: listItems, upsert } = useUserLists();
  const [trending, setTrending] = useState<AniMedia[] | null>(null);
  const [airing, setAiring] = useState<AniMedia[] | null>(null);
  const [weekly, setWeekly] = useState<AniMedia[] | null>(null);
  const [globalNews, setGlobalNews] = useState<GlobalAniNewsItem[]>([]);
  const [globalNewsLoading, setGlobalNewsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<NewsSectionFilter>("all");
  const [weeklyFilter, setWeeklyFilter] = useState<WeeklyFilter>("today");
  const userPickedWeeklyRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState<AniMedia | null>(null);

  const load = () => {
    setLoading(true);
    setGlobalNewsLoading(true);
    setError(false);
    Promise.all([fetchTrendingAnime(8), fetchAiringSchedule(8), fetchWeeklyAiringSchedule(28)])
      .then(([t, a, w]) => {
        setTrending(t);
        setAiring(a);
        setWeekly(w);
        if (!userPickedWeeklyRef.current) {
          const today = getLocalDayKey(Date.now());
          const hasToday = w.some(
            (m) =>
              m.nextAiringEpisode && getLocalDayKey(m.nextAiringEpisode.airingAt * 1000) === today,
          );
          if (!hasToday) setWeeklyFilter("week");
        }
        void fetchGlobalAnimeNews(t, 6)
          .then((articles) => setGlobalNews(articles))
          .catch(() => setGlobalNews([]))
          .finally(() => setGlobalNewsLoading(false));
      })
      .catch(() => {
        setError(true);
        setGlobalNewsLoading(false);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const savedLookup = useMemo(() => {
    const ids = new Set<number>();
    const titles = new Set<string>();
    for (const it of listItems) {
      ids.add(it.id);
      titles.add(it.title.trim().toLowerCase());
    }
    return { ids, titles };
  }, [listItems]);

  const isMediaSaved = (m: AniMedia): boolean => {
    if (savedLookup.ids.has(m.id)) return true;
    const t = (m.title.english || m.title.romaji || "").trim().toLowerCase();
    return t ? savedLookup.titles.has(t) : false;
  };

  const quickAddMedia = (m: AniMedia) => {
    if (isMediaSaved(m)) return;
    upsert({
      id: m.id,
      title: m.title.english || m.title.romaji,
      cover: m.coverImage.large,
      status: "planned",
      progress: 0,
      total: m.episodes ?? m.chapters ?? null,
      score: null,
      type: m.type ?? "ANIME",
      genres: m.genres,
      siteUrl: m.siteUrl,
    });
  };

  const { weeklyGroups, todayKey, tomorrowKey } = useMemo(() => {
    const now = Date.now();
    const today = getLocalDayKey(now);
    const tomorrow = getLocalDayKey(now + 86_400_000);
    if (!weekly || weekly.length === 0) {
      return { weeklyGroups: [], todayKey: today, tomorrowKey: tomorrow };
    }
    const dateFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
    const timeFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const buckets = new Map<
      string,
      {
        label: string;
        isToday: boolean;
        isTomorrow: boolean;
        items: { media: AniMedia; timeLabel: string }[];
      }
    >();

    for (const m of weekly) {
      if (!m.nextAiringEpisode) continue;
      if (weeklyFilter === "mylist" && !isMediaSaved(m)) continue;
      const ms = m.nextAiringEpisode.airingAt * 1000;
      const dayKey = getLocalDayKey(ms);
      if (weeklyFilter === "today" && dayKey !== today) continue;
      if (weeklyFilter === "tomorrow" && dayKey !== tomorrow) continue;

      let label = dateFmt.format(ms);
      const isToday = dayKey === today;
      const isTomorrow = dayKey === tomorrow;
      if (isToday) label = `${an.weeklyToday} · ${label}`;
      else if (isTomorrow) label = `${an.weeklyTomorrow} · ${label}`;

      if (!buckets.has(dayKey)) {
        buckets.set(dayKey, { label, isToday, isTomorrow, items: [] });
      }
      buckets.get(dayKey)!.items.push({ media: m, timeLabel: timeFmt.format(ms) });
    }
    return {
      weeklyGroups: Array.from(buckets.entries()),
      todayKey: today,
      tomorrowKey: tomorrow,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekly, weeklyFilter, locale, an.weeklyToday, an.weeklyTomorrow, savedLookup]);

  const weeklyFilterCounts = useMemo(() => {
    const counts = { today: 0, tomorrow: 0, week: 0, mylist: 0 };
    if (!weekly) return counts;
    for (const m of weekly) {
      if (!m.nextAiringEpisode) continue;
      counts.week++;
      const dk = getLocalDayKey(m.nextAiringEpisode.airingAt * 1000);
      if (dk === todayKey) counts.today++;
      if (dk === tomorrowKey) counts.tomorrow++;
      if (isMediaSaved(m)) counts.mylist++;
    }
    return counts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekly, todayKey, tomorrowKey, savedLookup]);

  const formatShowCount = (count: number) =>
    count === 1 ? an.weeklyCountOne : interpolate(an.weeklyCount, { count });

  const showAiring = filter === "all" || filter === "airing";
  const showSchedule = filter === "all" || filter === "schedule";
  const showTrending = filter === "all" || filter === "trending";
  const showStudios = filter === "all" || filter === "studios";

  const visibleWeeklyGroups =
    filter === "schedule" || weeklyFilter !== "week" ? weeklyGroups : weeklyGroups.slice(0, 2);

  return (
    <div className="ams-tab-content">
      <div
        className="ams-cat-bar ams-cat-bar-4up otk-scroll-rail"
        role="tablist"
        aria-label={an.filterAria}
      >
        {NEWS_SECTION_IDS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            className={`ams-cat-pill ${filter === id ? "active" : ""}`}
            onClick={() => setFilter(id)}
          >
            {an.filters[id]}
          </button>
        ))}
      </div>

      {showAiring && (
        <>
          <SectionHeader
            icon={<CalendarClock size={18} className="ams-ico-accent" />}
            title={an.airingTitle}
            subtitle={an.airingSubtitle}
          />
          {loading && <LoadingShimmer count={4} />}
          {error && <ErrorState onRetry={load} />}
          {airing && (
            <div className="ams-countdown-grid">
              {airing.slice(0, 6).map((m) => {
                const title = m.title.english || m.title.romaji;
                const saved = isMediaSaved(m);
                const studio = getMainStudioName(m);
                return (
                  <article key={m.id} className="ams-countdown-card">
                    <button
                      type="button"
                      className="ams-countdown-main"
                      onClick={() => setSelectedMedia(m)}
                    >
                      <MediaCoverImage
                        src={m.coverImage.large}
                        alt={title}
                        fallbackLabel={title}
                        className="ams-countdown-thumb"
                      />
                      <div className="ams-countdown-info">
                        <div
                          className={`ams-countdown-title ${isLatinDominant(title) ? "ams-title-latin" : ""}`}
                          dir={isLatinDominant(title) ? "ltr" : "auto"}
                        >
                          {title}
                        </div>
                        <div className="ams-countdown-ep">
                          {interpolate(an.episodeCountdown, { ep: m.nextAiringEpisode!.episode })}
                          <CountdownTimer seconds={m.nextAiringEpisode!.timeUntilAiring} />
                        </div>
                        {(studio || m.averageScore != null) && (
                          <div className="ams-countdown-meta">
                            {studio && <span className="ams-countdown-studio">{studio}</span>}
                            {studio && m.averageScore != null && <span aria-hidden="true">·</span>}
                            {m.averageScore != null && (
                              <span className="ams-inline-rating" dir="ltr">
                                <Star size={11} className="ams-star-ico" aria-hidden="true" />
                                <span>{(m.averageScore / 10).toFixed(1)}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      className={`ams-micro-btn ${saved ? "saved" : ""}`}
                      onClick={() => quickAddMedia(m)}
                      disabled={saved}
                      aria-label={saved ? an.inListAria : an.quickAddAria}
                      title={saved ? an.inListAria : an.quickAddAria}
                    >
                      {saved ? (
                        <Check size={14} aria-hidden="true" />
                      ) : (
                        <Plus size={15} aria-hidden="true" />
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {showSchedule && (
        <>
          <SectionHeader
            icon={<CalendarDays size={18} className="ams-ico-purple" />}
            title={an.weeklyTitle}
            subtitle={an.weeklySubtitle}
          />

          <div className="ams-weekly-filter-bar" role="tablist" aria-label={an.weeklyTitle}>
            {WEEKLY_FILTER_IDS.map((wid) => {
              const labelMap: Record<WeeklyFilter, string> = {
                today: an.weeklyToday,
                tomorrow: an.weeklyTomorrow,
                week: an.weeklyAllWeek,
                mylist: an.weeklyMyList,
              };
              const cnt = weeklyFilterCounts[wid];
              return (
                <button
                  key={wid}
                  type="button"
                  role="tab"
                  aria-selected={weeklyFilter === wid}
                  className={`ams-weekly-chip ${weeklyFilter === wid ? "active" : ""}`}
                  onClick={() => {
                    userPickedWeeklyRef.current = true;
                    setWeeklyFilter(wid);
                  }}
                >
                  <span>{labelMap[wid]}</span>
                  {cnt > 0 && <span className="ams-weekly-chip-count ams-tabular">{cnt}</span>}
                </button>
              );
            })}
          </div>

          {loading && <LoadingShimmer count={3} />}
          {!loading && visibleWeeklyGroups.length === 0 && (
            <div className="ams-coming">
              <p>{weeklyFilter === "mylist" ? an.weeklyMyListEmpty : an.weeklyEmpty}</p>
              {weeklyFilter !== "week" && (
                <button
                  type="button"
                  className="ams-weekly-reset-btn"
                  onClick={() => {
                    userPickedWeeklyRef.current = true;
                    setWeeklyFilter("week");
                  }}
                >
                  {an.weeklyShowAllBtn}
                </button>
              )}
            </div>
          )}
          {!loading && visibleWeeklyGroups.length > 0 && (
            <div className="ams-weekly-groups">
              {visibleWeeklyGroups.map(([dayKey, group]) => (
                <div key={dayKey} className="ams-weekly-day">
                  <div className="ams-weekly-day-head">
                    <span>{group.label}</span>
                    <span className="ams-weekly-day-count ams-tabular">
                      {formatShowCount(group.items.length)}
                    </span>
                  </div>
                  <div className="ams-weekly-slots">
                    {group.items.map(({ media: m, timeLabel }) => {
                      const title = m.title.english || m.title.romaji;
                      const saved = isMediaSaved(m);
                      const studio = getMainStudioName(m);
                      const isAired = (m.nextAiringEpisode?.timeUntilAiring ?? 1) <= 0;
                      return (
                        <div
                          key={`wk-${dayKey}-${m.id}`}
                          className={`ams-weekly-slot-row ${isAired ? "is-aired" : ""}`}
                        >
                          <button
                            type="button"
                            className="ams-weekly-slot"
                            onClick={() => setSelectedMedia(m)}
                          >
                            <MediaCoverImage
                              src={m.coverImage.large}
                              alt={title}
                              fallbackLabel={title}
                              className="ams-weekly-thumb"
                            />
                            <div className="ams-weekly-meta">
                              <div className="ams-weekly-time-row ams-tabular">
                                <span
                                  className={`ams-weekly-time-inline ${isAired ? "aired" : ""}`}
                                >
                                  {timeLabel}
                                </span>
                                {m.nextAiringEpisode && (
                                  <>
                                    <span className="ams-weekly-sep" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="ams-weekly-ep-badge">
                                      {interpolate(an.episodeShort, {
                                        ep: m.nextAiringEpisode.episode,
                                      })}
                                    </span>
                                    <span className="ams-weekly-sep" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="ams-weekly-ep-pair">
                                      <CountdownTimer
                                        seconds={m.nextAiringEpisode.timeUntilAiring}
                                      />
                                    </span>
                                  </>
                                )}
                              </div>
                              <span
                                className={`ams-weekly-name ${isLatinDominant(title) ? "ams-title-latin" : ""}`}
                                dir={isLatinDominant(title) ? "ltr" : "auto"}
                              >
                                {title}
                              </span>
                              {studio && (
                                <span className="ams-weekly-studio">
                                  <span className="ams-weekly-studio-name" dir="ltr">
                                    {studio}
                                  </span>
                                </span>
                              )}
                            </div>
                          </button>

                          <button
                            type="button"
                            className={`ams-micro-btn ams-weekly-add-btn ${saved ? "saved" : ""}`}
                            onClick={() => quickAddMedia(m)}
                            disabled={saved}
                            aria-label={saved ? an.inListAria : an.quickAddAria}
                            title={saved ? an.inListAria : an.quickAddAria}
                          >
                            {saved ? (
                              <Check size={14} aria-hidden="true" />
                            ) : (
                              <Plus size={15} aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              {filter === "all" && weeklyFilter === "week" && weeklyGroups.length > 2 && (
                <button
                  type="button"
                  className="ams-weekly-expand-btn"
                  onClick={() => setFilter("schedule")}
                >
                  <CalendarDays size={15} aria-hidden="true" />
                  <span>{an.weeklyShowAllBtn}</span>
                </button>
              )}
            </div>
          )}
        </>
      )}

      {showTrending && (
        <>
          <SectionHeader
            icon={<Flame size={18} className="ams-ico-gold" />}
            title={an.trendingTitle}
            subtitle={an.trendingSubtitle}
          />
          {loading && <LoadingShimmer count={4} />}
          {trending && (
            <div className="ams-news-grid">
              {trending.map((m) => {
                const title = m.title.english || m.title.romaji;
                const genres = localizeAnimeGenres((m.genres || []).slice(0, 2), locale);
                const formatLabel = getMediaFormatLabel(m.format, locale);
                const studio = getMainStudioName(m);
                const saved = isMediaSaved(m);
                const subMetaParts: string[] = [];
                if (formatLabel) subMetaParts.push(formatLabel);
                if (m.episodes) {
                  subMetaParts.push(interpolate(an.episodesTotalUnit, { count: m.episodes }));
                }
                if (studio) subMetaParts.push(studio);

                return (
                  <article key={m.id} className="ams-news-card">
                    <button
                      type="button"
                      className="ams-news-card-hit"
                      onClick={() => setSelectedMedia(m)}
                    >
                      <div className="ams-news-cover">
                        <MediaCoverImage
                          src={m.coverImage.large}
                          alt={title}
                          fallbackLabel={title}
                          className="ams-news-cover-img"
                        />
                        <div className="ams-news-cover-scrim" aria-hidden="true" />
                        {m.averageScore != null && (
                          <span className="ams-score" dir="ltr">
                            <Star size={12} className="ams-star-ico" aria-hidden="true" />
                            <span>{(m.averageScore / 10).toFixed(1)}</span>
                          </span>
                        )}
                      </div>
                      <div className="ams-news-body">
                        {genres.length > 0 && (
                          <div className="ams-news-meta-line">{genres.join(" · ")}</div>
                        )}
                        <h4
                          className={`ams-news-title ${isLatinDominant(title) ? "ams-title-latin" : ""}`}
                          dir={isLatinDominant(title) ? "ltr" : "auto"}
                        >
                          {title}
                        </h4>
                        {subMetaParts.length > 0 && (
                          <div className="ams-news-submeta ams-tabular">
                            {subMetaParts.join(" · ")}
                          </div>
                        )}
                      </div>
                    </button>

                    <div className="ams-news-foot">
                      <span className="ams-news-foot-note">
                        {m.nextAiringEpisode ? (
                          <>
                            <span>
                              {interpolate(an.episodeCountdown, {
                                ep: m.nextAiringEpisode.episode,
                              })}
                            </span>
                            <CountdownTimer seconds={m.nextAiringEpisode.timeUntilAiring} />
                          </>
                        ) : (
                          <span>{studio || formatLabel || "AniList"}</span>
                        )}
                      </span>
                      {saved && (
                        <span
                          className="ams-news-saved-badge"
                          aria-label={an.inListAria}
                          title={an.inListAria}
                        >
                          <Check size={12} aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {filter === "all" && (globalNewsLoading || globalNews.length > 0) && (
        <>
          <SectionHeader
            icon={<Newspaper size={18} className="ams-ico-sky" />}
            title={an.globalNewsTitle}
            subtitle={an.globalNewsSubtitle}
          />
          {globalNewsLoading ? (
            <LoadingShimmer count={3} />
          ) : (
            <div className="ams-global-news-list">
              {globalNews
                .filter((item) => isSafeExternalUrl(item.url))
                .map((item) => (
                  <article key={`${item.animeId}-${item.id}`} className="ams-global-news-row">
                    <button
                      type="button"
                      className="ams-global-news-thumb-btn"
                      onClick={() => setSelectedMedia(item.media)}
                      aria-label={item.animeTitle}
                    >
                      <MediaCoverImage
                        src={item.animeCover}
                        alt={item.animeTitle}
                        fallbackLabel={item.animeTitle}
                        className="ams-global-news-thumb"
                      />
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ams-global-news-link"
                      aria-label={`${item.title} — ${an.openArticleAria}`}
                    >
                      <div className="ams-global-news-body">
                        <span className="ams-global-news-title">
                          <bdi>{item.title}</bdi>
                        </span>
                        <span className="ams-global-news-meta ams-tabular">
                          <bdi>{item.animeTitle}</bdi>
                          {item.date && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {new Date(item.date).toLocaleDateString(
                                  locale === "ar" ? "ar-EG" : "en-US",
                                  { year: "numeric", month: "short", day: "numeric" },
                                )}
                              </span>
                            </>
                          )}
                          {item.author && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr">{item.author}</span>
                            </>
                          )}
                        </span>
                      </div>
                      <ArrowUpLeft
                        size={15}
                        className="ams-ext-arrow ogd-rtl-flip"
                        aria-hidden="true"
                      />
                    </a>
                  </article>
                ))}
            </div>
          )}
        </>
      )}

      {showStudios && (
        <>
          <SectionHeader
            icon={<Building2 size={18} className="ams-ico-sky" />}
            title={an.studiosTitle}
            subtitle={an.studiosSubtitle}
          />
          <div className="ams-studio-grid">
            {STUDIO_ACCOUNTS.map((s) => (
              <article key={s.name} className="ams-studio-card">
                <div className="ams-studio-head">
                  <span className="ams-studio-mark" aria-hidden="true">
                    {s.mark}
                  </span>
                  <div className="ams-studio-id">
                    <div className="ams-studio-name" dir="ltr">
                      {s.name}
                    </div>
                    <div className="ams-studio-handle" dir="ltr">
                      {s.handle}
                    </div>
                  </div>
                </div>
                <div className="ams-studio-actions">
                  {onSelectStudio && (
                    <button
                      type="button"
                      className="ams-studio-browse-btn"
                      onClick={() => onSelectStudio(s.name)}
                    >
                      {an.browseStudioWorks}
                    </button>
                  )}
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ams-studio-x-btn"
                    aria-label={`${an.viewOnX}: ${s.name}`}
                  >
                    X
                  </a>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {selectedMedia && (
        <AnimeDetailModal
          media={selectedMedia}
          fallbackCover={selectedMedia.coverImage.large}
          onClose={() => setSelectedMedia(null)}
          onSelectStudio={
            onSelectStudio
              ? (studioName) => {
                  setSelectedMedia(null);
                  onSelectStudio(studioName);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
