import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  Inbox,
  Loader2,
  MessageSquarePlus,
  PauseCircle,
  Play,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import AnimeDetailModal from "./AnimeDetailModal";
import { AnimeSelectSheet, MediaCoverImage, SectionHeader } from "./AnimeShared";
import { isLatinDominant } from "./anime-utils";
import {
  parseWatchlistImport,
  serializeWatchlistExport,
  useUserLists,
  type TrackingItem,
  type TrackingStatus,
} from "@/hooks/useUserLists";
import { recommendAnimeManga, type AnimeRecommendation } from "@/lib/ai.functions";
import { lookupCompactMedia, type AniMedia } from "@/lib/anilist";
import { useI18n, interpolate } from "@/lib/i18n";

const STATUS_IDS: (TrackingStatus | "all")[] = [
  "all",
  "watching",
  "planned",
  "completed",
  "dropped",
];

export default function TrackingTab({
  initialFilter,
  focusKey,
}: {
  initialFilter?: TrackingStatus | "all";
  focusKey?: number;
}) {
  const { dict, locale } = useI18n();
  const at = dict.anime.tracking;
  const { items, upsert, importItems, remove, updateProgress, setStatus, setScore, setNote } =
    useUserLists();
  const [filter, setFilter] = useState<TrackingStatus | "all">(initialFilter || "all");
  const [showAdd, setShowAdd] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backupNotice, setBackupNotice] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const recommendSrv = useServerFn(recommendAnimeManga);
  const [pref, setPref] = useState("");
  const [recs, setRecs] = useState<AnimeRecommendation[]>([]);
  const [enrichedRecs, setEnrichedRecs] = useState<Record<string, AniMedia>>({});
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<TrackingItem | null>(null);
  const [selectedRecDetail, setSelectedRecDetail] = useState<{
    media?: AniMedia | null;
    title: string;
  } | null>(null);
  const [openNoteIds, setOpenNoteIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (initialFilter) setFilter(initialFilter);
  }, [initialFilter, focusKey]);

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.status === filter)),
    [items, filter],
  );

  const stats = useMemo(() => {
    const s = {
      watching: 0,
      planned: 0,
      completed: 0,
      dropped: 0,
      totalEpisodes: 0,
      totalChapters: 0,
      ratedCount: 0,
      scoreSum: 0,
    };
    items.forEach((i) => {
      s[i.status]++;
      if (Number.isFinite(i.progress) && i.progress > 0) {
        if (i.type === "MANGA") s.totalChapters += i.progress;
        else s.totalEpisodes += i.progress;
      }
      if (i.score != null && Number.isFinite(i.score) && i.score > 0) {
        s.ratedCount++;
        s.scoreSum += i.score;
      }
    });
    const estimatedHours = Math.round((s.totalEpisodes * 24) / 60);
    const avgScore = s.ratedCount > 0 ? (s.scoreSum / s.ratedCount).toFixed(1) : null;
    return { ...s, estimatedHours, avgScore };
  }, [items]);

  const handleExportJson = () => {
    try {
      const payload = serializeWatchlistExport(items);
      const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const a = document.createElement("a");
      a.href = url;
      a.download = `otaka-watchlist-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupNotice({ kind: "success", text: at.exportSuccess });
    } catch {
      setBackupNotice({ kind: "error", text: at.importError });
    }
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = parseWatchlistImport(raw);
      if (!parsed) {
        setBackupNotice({ kind: "error", text: at.importError });
        return;
      }
      const mergedCount = importItems(parsed);
      setBackupNotice({
        kind: "success",
        text: interpolate(at.importSuccess, { count: mergedCount }),
      });
    } catch {
      setBackupNotice({ kind: "error", text: at.importError });
    }
  };

  const loadRecommendations = async (overridePref?: string) => {
    const activePref = overridePref !== undefined ? overridePref : pref;
    if (overridePref !== undefined) setPref(overridePref);
    setRecLoading(true);
    setRecError(null);
    try {
      const tasteSignals = items.slice(0, 15).map((i) => ({
        title: i.title,
        status: i.status,
        score: i.score,
        type: i.type,
      }));
      const res = await recommendSrv({
        data: {
          trackedTitles: items.map((i) => i.title),
          tasteSignals,
          excludeTitles: recs.map((r) => r.title),
          preference: activePref,
          locale,
        },
      });
      if (res.error) setRecError(res.error);
      const nextRecs = res.items || [];
      setRecs(nextRecs);
      if (nextRecs.length > 0) {
        void Promise.all(
          nextRecs.map(async (r) => {
            const match = await lookupCompactMedia(
              r.title,
              r.mediaType === "manga" ? "MANGA" : "ANIME",
            );
            return [r.title.toLowerCase(), match] as const;
          }),
        ).then((pairs) => {
          const map: Record<string, AniMedia> = {};
          for (const [k, m] of pairs) {
            if (m) map[k] = m;
          }
          setEnrichedRecs(map);
        });
      }
    } catch {
      setRecError(at.recErrorFallback);
    } finally {
      setRecLoading(false);
    }
  };

  const quickTasteChips = useMemo(
    () => [at.recChipMystery, at.recChipShort, at.recChipDrama, at.recChipFantasy],
    [at.recChipMystery, at.recChipShort, at.recChipDrama, at.recChipFantasy],
  );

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

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<BookmarkCheck size={18} className="ams-ico-green" />}
        title={at.title}
        subtitle={at.subtitle}
      />

      <div className="ams-stats-grid">
        <div className="ams-stat-card">
          <div className="ams-stat-icon">
            <Play size={16} className="ams-ico-sky" aria-hidden="true" />
          </div>
          <div className="ams-stat-value">{stats.watching}</div>
          <div className="ams-stat-label">{at.statuses.watching}</div>
        </div>
        <div className="ams-stat-card">
          <div className="ams-stat-icon">
            <Bookmark size={16} className="ams-ico-purple" aria-hidden="true" />
          </div>
          <div className="ams-stat-value">{stats.planned}</div>
          <div className="ams-stat-label">{at.statuses.planned}</div>
        </div>
        <div className="ams-stat-card">
          <div className="ams-stat-icon">
            <CheckCircle2 size={16} className="ams-ico-green" aria-hidden="true" />
          </div>
          <div className="ams-stat-value">{stats.completed}</div>
          <div className="ams-stat-label">{at.statuses.completed}</div>
        </div>
        <div className="ams-stat-card">
          <div className="ams-stat-icon">
            <PauseCircle size={16} className="ams-ico-muted" aria-hidden="true" />
          </div>
          <div className="ams-stat-value">{stats.dropped}</div>
          <div className="ams-stat-label">{at.statuses.dropped}</div>
        </div>
      </div>

      {items.length > 0 && (
        <div className="ams-tracking-summary">
          <span className="ams-tracking-summary-item">
            {interpolate(at.summaryLogged, { count: stats.totalEpisodes })}
          </span>
          {stats.totalChapters > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="ams-tracking-summary-item">
                {interpolate(at.summaryChaptersLogged, { count: stats.totalChapters })}
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="ams-tracking-summary-item">
            {interpolate(at.summaryHours, { hours: stats.estimatedHours })}
          </span>
          {stats.avgScore && (
            <>
              <span aria-hidden="true">·</span>
              <span className="ams-tracking-summary-item">
                <span>{at.summaryAvgScore}</span>
                <strong dir="ltr">{stats.avgScore} / 10</strong>
              </span>
            </>
          )}
        </div>
      )}

      <div className="ams-backup-bar">
        <button
          type="button"
          className="ams-backup-btn"
          onClick={handleExportJson}
          disabled={items.length === 0}
        >
          <Download size={14} aria-hidden="true" />
          <span>{at.exportBtn}</span>
        </button>
        <button
          type="button"
          className="ams-backup-btn"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={14} aria-hidden="true" />
          <span>{at.importBtn}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="ams-sr-only"
          onChange={(e) => void handleImportFile(e)}
        />
      </div>

      {backupNotice && (
        <div
          className={`ams-backup-notice ${backupNotice.kind}`}
          role={backupNotice.kind === "error" ? "alert" : "status"}
        >
          {backupNotice.kind === "error" ? (
            <AlertCircle size={14} aria-hidden="true" />
          ) : (
            <Check size={14} aria-hidden="true" />
          )}
          <span>{backupNotice.text}</span>
          <button
            type="button"
            className="ams-backup-notice-close"
            onClick={() => setBackupNotice(null)}
            aria-label={at.cancelAdd}
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      <section className="ams-rec-box" aria-label={at.recBoxAria}>
        <div className="ams-rec-head">
          <div className="ams-rec-title">
            <Compass size={16} className="ams-ico-accent" aria-hidden="true" />
            <span>{at.recTitle}</span>
          </div>
          <span className="ams-rec-hint">{at.recHint}</span>
        </div>
        <div className="ams-rec-chips" role="group" aria-label={at.recTitle}>
          {quickTasteChips.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`ams-rec-chip ${pref.trim() === chip ? "active" : ""}`}
              onClick={() => void loadRecommendations(chip)}
              disabled={recLoading}
            >
              {chip}
            </button>
          ))}
        </div>
        <div className="ams-search-row ams-rec-search-row">
          <input
            className="ams-search-input"
            value={pref}
            onChange={(e) => setPref(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !recLoading) void loadRecommendations();
            }}
            placeholder={at.recPlaceholder}
            aria-label={at.recInputAria}
          />
          <button
            type="button"
            className="ams-ext-primary ams-rec-submit"
            onClick={() => void loadRecommendations()}
            disabled={recLoading}
          >
            {recLoading ? (
              <Loader2 size={13} className="ams-spin" aria-hidden="true" />
            ) : (
              <Compass size={13} aria-hidden="true" />
            )}
            <span>{recLoading ? at.recLoadingBtn : at.recSubmitShort}</span>
          </button>
        </div>

        {recError && (
          <div className="ams-error ams-rec-error" role="alert">
            <div className="ams-error-row">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{recError}</span>
            </div>
          </div>
        )}

        {recs.length > 0 && (
          <div className="ams-rec-grid">
            {recs.map((rec, idx) => {
              const media = enrichedRecs[rec.title.toLowerCase()];
              const displayTitle = media?.title.english || media?.title.romaji || rec.title;
              const alreadySaved = items.some(
                (it) =>
                  (media?.id != null && it.id === media.id) ||
                  it.title.trim().toLowerCase() === rec.title.trim().toLowerCase() ||
                  it.title.trim().toLowerCase() === displayTitle.trim().toLowerCase(),
              );
              const metaItems = [
                rec.mediaType === "manga" ? at.mediaManga : at.mediaAnime,
                ...(rec.tags.slice(0, 2) || []),
              ];
              return (
                <article key={`${rec.title}-${idx}`} className="ams-rec-card">
                  <div className="ams-rec-card-top">
                    <button
                      type="button"
                      className="ams-rec-card-hit"
                      onClick={() =>
                        setSelectedRecDetail({ media: media ?? null, title: displayTitle })
                      }
                    >
                      <MediaCoverImage
                        src={media?.coverImage?.large}
                        alt={displayTitle}
                        fallbackLabel={displayTitle}
                        className="ams-rec-poster"
                      />
                      <div className="ams-rec-card-body">
                        <div className="ams-rec-meta-row ams-tabular">
                          <span className="ams-news-meta-line">{metaItems.join(" · ")}</span>
                          {media?.averageScore != null && (
                            <span className="ams-inline-rating" dir="ltr">
                              <Star size={11} className="ams-star-ico" aria-hidden="true" />
                              <span>{(media.averageScore / 10).toFixed(1)}</span>
                            </span>
                          )}
                        </div>
                        <h4
                          className={`ams-rec-name ${isLatinDominant(displayTitle) ? "ams-title-latin" : ""}`}
                          dir={isLatinDominant(displayTitle) ? "ltr" : "auto"}
                        >
                          {displayTitle}
                        </h4>
                        <p className="ams-rec-reason" dir="auto">
                          {rec.reason}
                        </p>
                      </div>
                    </button>
                  </div>
                  <div className="ams-rec-card-foot">
                    <button
                      type="button"
                      className="ams-rec-detail-link"
                      onClick={() =>
                        setSelectedRecDetail({ media: media ?? null, title: displayTitle })
                      }
                    >
                      <span>{at.detailsBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={alreadySaved}
                      className={`ams-rec-add ${alreadySaved ? "saved" : ""}`}
                      onClick={() =>
                        upsert({
                          id: media?.id ?? Date.now() + idx,
                          title: displayTitle,
                          cover: media?.coverImage?.large || "",
                          status: "planned",
                          progress: 0,
                          total: media?.episodes ?? media?.chapters ?? null,
                          score: null,
                          type: rec.mediaType === "manga" ? "MANGA" : "ANIME",
                          genres: media?.genres,
                          siteUrl: media?.siteUrl,
                        })
                      }
                    >
                      {alreadySaved ? (
                        <>
                          <Check size={14} aria-hidden="true" />
                          <span>{at.inYourList}</span>
                        </>
                      ) : (
                        <>
                          <Plus size={14} aria-hidden="true" />
                          <span>{at.addToList}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="ams-cat-bar ams-cat-bar-5status" role="tablist" aria-label={at.filterAria}>
        {STATUS_IDS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            className={`ams-cat-pill ${filter === id ? "active" : ""}`}
            onClick={() => setFilter(id)}
          >
            {at.statuses[id]}
          </button>
        ))}
      </div>

      <button type="button" className="ams-add-btn" onClick={() => setShowAdd((v) => !v)}>
        {showAdd ? (
          <>
            <X size={15} aria-hidden="true" />
            <span>{at.cancelAdd}</span>
          </>
        ) : (
          <>
            <Plus size={15} aria-hidden="true" />
            <span>{at.addNewWork}</span>
          </>
        )}
      </button>

      {showAdd && (
        <AddForm
          onAdd={(it) => {
            upsert(it);
            setShowAdd(false);
          }}
        />
      )}

      {filtered.length === 0 ? (
        <div className="ams-coming">
          <div className="ams-coming-icon" aria-hidden="true">
            <Inbox size={36} className="ams-ico-muted" />
          </div>
          <h3>{at.emptyTitle}</h3>
          <p>{at.emptyDesc}</p>
        </div>
      ) : (
        <div className="ams-tracking-list">
          {filtered.map((it) => {
            const hasNote = Boolean(it.note && it.note.trim().length > 0);
            const noteOpen = Boolean(openNoteIds[it.id]);
            return (
              <div key={it.id} className="ams-tracking-item">
                <div className="ams-tracking-top">
                  <button
                    type="button"
                    className="ams-tracking-cover-hit"
                    onClick={() => setSelectedItem(it)}
                    aria-label={`${at.detailsBtn}: ${it.title}`}
                  >
                    <MediaCoverImage
                      src={it.cover}
                      alt={it.title}
                      className="ams-tracking-cover"
                      fallbackLabel={it.title}
                    />
                  </button>
                  <div className="ams-tracking-info">
                    <div className="ams-tracking-head-row">
                      <button
                        type="button"
                        className={`ams-tracking-title ams-tracking-title-btn ${isLatinDominant(it.title) ? "ams-title-latin" : ""}`}
                        dir={isLatinDominant(it.title) ? "ltr" : "auto"}
                        onClick={() => setSelectedItem(it)}
                      >
                        {it.title}
                      </button>
                      <div className="ams-tracking-corner-btns">
                        <button
                          type="button"
                          className="ams-tracking-icon-btn"
                          onClick={() => setSelectedItem(it)}
                          aria-label={`${at.detailsBtn}: ${it.title}`}
                          title={at.detailsBtn}
                        >
                          <ExternalLink size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="ams-tracking-icon-btn ams-tracking-del"
                          onClick={() => remove(it.id)}
                          aria-label={`${at.deleteWorkAria}: ${it.title}`}
                          title={at.deleteWorkAria}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="ams-tracking-meta ams-tabular">
                      <span>
                        {at.progressLabel} {it.progress}
                        {it.total ? ` / ${it.total}` : ""}{" "}
                        {it.type === "MANGA" ? at.chapterUnit : at.episodeUnit}
                      </span>
                      {it.score != null && (
                        <span className="ams-inline-rating">
                          <span aria-hidden="true">·</span>
                          <Star size={11} className="ams-star-ico" aria-hidden="true" />
                          <span>{it.score}</span>
                        </span>
                      )}
                    </div>

                    {it.total != null && it.total > 0 && (
                      <div
                        className="ams-tracking-progress-track"
                        role="progressbar"
                        aria-valuenow={Math.min(it.progress, it.total)}
                        aria-valuemin={0}
                        aria-valuemax={it.total}
                        aria-label={it.title}
                      >
                        <div
                          className="ams-tracking-progress-fill"
                          style={{
                            width: `${Math.min(100, Math.round((Math.max(0, it.progress) / it.total) * 100))}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="ams-tracking-controls">
                  <div className="ams-tracking-stepper">
                    <button
                      type="button"
                      onClick={() => updateProgress(it.id, -1)}
                      aria-label={it.type === "MANGA" ? at.decChapterAria : at.decEpisodeAria}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => updateProgress(it.id, +1)}
                      aria-label={it.type === "MANGA" ? at.incChapterAria : at.incEpisodeAria}
                    >
                      +
                    </button>
                  </div>
                  <AnimeSelectSheet
                    value={it.status}
                    options={statusOptions}
                    onChange={(next) => setStatus(it.id, next)}
                    sheetTitle={at.statusSelectAria}
                    ariaLabel={at.statusSelectAria}
                    className="ams-tracking-sheet-select"
                  />
                  <AnimeSelectSheet
                    value={it.score != null ? String(it.score) : ""}
                    options={scoreOptions}
                    onChange={(val) => setScore(it.id, val ? Number(val) : null)}
                    sheetTitle={at.scoreLabel}
                    ariaLabel={`${at.scoreSelectAria}: ${it.title}`}
                    className="ams-tracking-score-trigger"
                    layout="grid"
                  />
                </div>

                <div className="ams-tracking-note-row">
                  {noteOpen ? (
                    <TrackingNoteInput
                      value={it.note ?? ""}
                      placeholder={at.notePlaceholder}
                      ariaLabel={`${at.noteAria}: ${it.title}`}
                      autoFocus
                      onSave={(nextNote) => {
                        setNote(it.id, nextNote);
                        setOpenNoteIds((prev) => ({ ...prev, [it.id]: false }));
                      }}
                    />
                  ) : hasNote ? (
                    <button
                      type="button"
                      className="ams-tracking-note-preview"
                      onClick={() => setOpenNoteIds((prev) => ({ ...prev, [it.id]: true }))}
                      aria-label={`${at.editNoteBtn}: ${it.title}`}
                    >
                      <MessageSquarePlus size={13} aria-hidden="true" />
                      <span dir="auto">{it.note}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="ams-tracking-note-trigger"
                      onClick={() => setOpenNoteIds((prev) => ({ ...prev, [it.id]: true }))}
                    >
                      <MessageSquarePlus size={13} aria-hidden="true" />
                      <span>{at.addNoteBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedItem && (
        <AnimeDetailModal
          media={
            selectedItem.id < 10_000_000
              ? {
                  id: selectedItem.id,
                  type: selectedItem.type,
                  title: { romaji: selectedItem.title, english: selectedItem.title },
                  coverImage: { large: selectedItem.cover },
                  episodes: selectedItem.type === "MANGA" ? undefined : selectedItem.total,
                  chapters: selectedItem.type === "MANGA" ? selectedItem.total : undefined,
                  siteUrl: selectedItem.siteUrl,
                }
              : null
          }
          lookupTitle={selectedItem.title}
          fallbackCover={selectedItem.cover}
          onClose={() => setSelectedItem(null)}
        />
      )}

      {selectedRecDetail && (
        <AnimeDetailModal
          media={selectedRecDetail.media}
          lookupTitle={selectedRecDetail.title}
          fallbackCover={selectedRecDetail.media?.coverImage?.large || ""}
          onClose={() => setSelectedRecDetail(null)}
        />
      )}
    </div>
  );
}

function TrackingNoteInput({
  value,
  placeholder,
  ariaLabel,
  autoFocus,
  onSave,
}: {
  value: string;
  placeholder: string;
  ariaLabel: string;
  autoFocus?: boolean;
  onSave: (nextValue: string) => void;
}) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  return (
    <input
      className="ams-tracking-note-input"
      value={draft}
      maxLength={240}
      autoFocus={autoFocus}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        onSave(draft);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      placeholder={placeholder}
      aria-label={ariaLabel}
    />
  );
}

function AddForm({
  onAdd,
}: {
  onAdd: (it: {
    id: number;
    title: string;
    cover: string;
    status: TrackingStatus;
    progress: number;
    total?: number | null;
    type: "ANIME" | "MANGA";
  }) => void;
}) {
  const { dict } = useI18n();
  const at = dict.anime.tracking;
  const [title, setTitle] = useState("");
  const [cover, setCover] = useState("");
  const [total, setTotal] = useState("");
  const [status, setStatus] = useState<TrackingStatus>("watching");
  const [mediaType, setMediaType] = useState<"ANIME" | "MANGA">("ANIME");

  return (
    <div className="ams-add-form">
      <div
        className="ams-add-type-toggle"
        role="group"
        aria-label={`${at.mediaAnime} / ${at.mediaManga}`}
      >
        <button
          type="button"
          className={`ams-add-type-btn ${mediaType === "ANIME" ? "active" : ""}`}
          onClick={() => setMediaType("ANIME")}
          aria-pressed={mediaType === "ANIME"}
        >
          {at.mediaAnime}
        </button>
        <button
          type="button"
          className={`ams-add-type-btn ${mediaType === "MANGA" ? "active" : ""}`}
          onClick={() => setMediaType("MANGA")}
          aria-pressed={mediaType === "MANGA"}
        >
          {at.mediaManga}
        </button>
      </div>
      <input
        className="ams-search-input"
        placeholder={at.formTitlePlaceholder}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label={at.formTitleAria}
      />
      <input
        className="ams-search-input"
        placeholder={at.formCoverPlaceholder}
        value={cover}
        onChange={(e) => setCover(e.target.value)}
        aria-label={at.formCoverAria}
      />
      <div className="ams-add-row">
        <input
          className="ams-search-input"
          placeholder={
            mediaType === "MANGA" ? at.formTotalChaptersPlaceholder : at.formTotalPlaceholder
          }
          type="number"
          min={1}
          value={total}
          onChange={(e) => setTotal(e.target.value)}
          aria-label={at.formTotalAria}
        />
        <AnimeSelectSheet
          value={status}
          options={[
            { value: "watching", label: at.statuses.watching },
            { value: "planned", label: at.statuses.planned },
            { value: "completed", label: at.statuses.completed },
            { value: "dropped", label: at.statuses.dropped },
          ]}
          onChange={setStatus}
          sheetTitle={at.formStatusAria}
          ariaLabel={at.formStatusAria}
          className="ams-search-input ams-select-full"
        />
      </div>
      <button
        type="button"
        className="ams-ext-btn ams-ext-primary"
        onClick={() => {
          if (!title.trim()) return;
          onAdd({
            id: Date.now(),
            title: title.trim(),
            cover: cover.trim(),
            status,
            progress: 0,
            total: total ? Number(total) : null,
            type: mediaType,
          });
        }}
      >
        {at.saveToListBtn}
      </button>
    </div>
  );
}
