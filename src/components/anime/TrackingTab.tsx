import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Inbox,
  Loader2,
  PauseCircle,
  Play,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { MediaCoverImage, SectionHeader } from "./AnimeShared";
import { useUserLists, type TrackingStatus } from "@/hooks/useUserLists";
import { recommendAnimeManga, type AnimeRecommendation } from "@/lib/ai.functions";
import { useI18n } from "@/lib/i18n";

const STATUS_IDS: (TrackingStatus | "all")[] = [
  "all",
  "watching",
  "planned",
  "completed",
  "dropped",
];

export default function TrackingTab({ initialFilter }: { initialFilter?: TrackingStatus | "all" }) {
  const { dict, locale } = useI18n();
  const at = dict.anime.tracking;
  const { items, upsert, remove, updateProgress, setStatus } = useUserLists();
  const [filter, setFilter] = useState<TrackingStatus | "all">(initialFilter || "all");
  const [showAdd, setShowAdd] = useState(false);

  const recommendSrv = useServerFn(recommendAnimeManga);
  const [pref, setPref] = useState("");
  const [recs, setRecs] = useState<AnimeRecommendation[]>([]);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);

  useEffect(() => {
    if (initialFilter) setFilter(initialFilter);
  }, [initialFilter]);

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.status === filter)),
    [items, filter],
  );

  const stats = useMemo(() => {
    const s = { watching: 0, planned: 0, completed: 0, dropped: 0 };
    items.forEach((i) => s[i.status]++);
    return s;
  }, [items]);

  const loadRecommendations = async () => {
    setRecLoading(true);
    setRecError(null);
    try {
      const res = await recommendSrv({
        data: {
          trackedTitles: items.map((i) => i.title),
          preference: pref,
          locale,
        },
      });
      if (res.error) setRecError(res.error);
      setRecs(res.items || []);
    } catch {
      setRecError(at.recErrorFallback);
    } finally {
      setRecLoading(false);
    }
  };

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

      <section className="ams-rec-box" aria-label={at.recBoxAria}>
        <div className="ams-rec-head">
          <div className="ams-rec-title">
            <Sparkles size={16} className="ams-ico-accent" aria-hidden="true" />
            <span>{at.recTitle}</span>
          </div>
          <span className="ams-rec-hint">{at.recHint}</span>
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
            className="ams-ext-btn ams-ext-primary ams-rec-submit"
            onClick={() => void loadRecommendations()}
            disabled={recLoading}
          >
            {recLoading ? (
              <>
                <Loader2 size={15} className="ams-spin" aria-hidden="true" />
                <span>{at.recLoadingBtn}</span>
              </>
            ) : (
              <>
                <Sparkles size={15} aria-hidden="true" />
                <span>{at.recSubmitBtn}</span>
              </>
            )}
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
              const alreadySaved = items.some(
                (it) => it.title.trim().toLowerCase() === rec.title.trim().toLowerCase(),
              );
              const metaItems = [
                rec.mediaType === "manga" ? at.mediaManga : at.mediaAnime,
                ...rec.tags.slice(0, 2),
              ];
              return (
                <div key={`${rec.title}-${idx}`} className="ams-rec-card">
                  <div className="ams-news-meta-line">{metaItems.join(" · ")}</div>
                  <h4 className="ams-rec-name" dir="auto">
                    {rec.title}
                  </h4>
                  <p className="ams-rec-reason" dir="auto">
                    {rec.reason}
                  </p>
                  <button
                    type="button"
                    disabled={alreadySaved}
                    className={`ams-rec-add ${alreadySaved ? "saved" : ""}`}
                    onClick={() =>
                      upsert({
                        id: Date.now() + idx,
                        title: rec.title,
                        cover: "",
                        status: "planned",
                        progress: 0,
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
              );
            })}
          </div>
        )}
      </section>

      <div className="ams-cat-bar otk-scroll-rail" role="tablist" aria-label={at.filterAria}>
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
          {filtered.map((it) => (
            <div key={it.id} className="ams-tracking-item">
              <MediaCoverImage
                src={it.cover}
                alt={it.title}
                className="ams-tracking-cover"
                fallbackLabel={it.title}
              />
              <div className="ams-tracking-info">
                <div className="ams-tracking-title" dir="auto">
                  {it.title}
                </div>
                <div className="ams-tracking-meta ams-tabular">
                  <span>
                    {at.progressLabel} {it.progress}
                    {it.total ? ` / ${it.total}` : ""}
                  </span>
                  {it.score != null && (
                    <span className="ams-inline-rating">
                      <span aria-hidden="true">·</span>
                      <Star size={11} className="ams-star-ico" aria-hidden="true" />
                      <span>{it.score}</span>
                    </span>
                  )}
                </div>
                <div className="ams-tracking-actions">
                  <button
                    type="button"
                    onClick={() => updateProgress(it.id, -1)}
                    aria-label={at.decEpisodeAria}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProgress(it.id, +1)}
                    aria-label={at.incEpisodeAria}
                  >
                    +
                  </button>
                  <select
                    value={it.status}
                    onChange={(e) => setStatus(it.id, e.target.value as TrackingStatus)}
                    aria-label={at.statusSelectAria}
                  >
                    <option value="watching">{at.statuses.watching}</option>
                    <option value="planned">{at.statuses.planned}</option>
                    <option value="completed">{at.statuses.completed}</option>
                    <option value="dropped">{at.statuses.dropped}</option>
                  </select>
                  <button
                    type="button"
                    className="ams-tracking-del"
                    onClick={() => remove(it.id)}
                    aria-label={at.deleteWorkAria}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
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
  }) => void;
}) {
  const { dict } = useI18n();
  const at = dict.anime.tracking;
  const [title, setTitle] = useState("");
  const [cover, setCover] = useState("");
  const [total, setTotal] = useState("");
  const [status, setStatus] = useState<TrackingStatus>("watching");

  return (
    <div className="ams-add-form">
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
          placeholder={at.formTotalPlaceholder}
          type="number"
          value={total}
          onChange={(e) => setTotal(e.target.value)}
          aria-label={at.formTotalAria}
        />
        <select
          className="ams-search-input"
          value={status}
          onChange={(e) => setStatus(e.target.value as TrackingStatus)}
          aria-label={at.formStatusAria}
        >
          <option value="watching">{at.statuses.watching}</option>
          <option value="planned">{at.statuses.planned}</option>
          <option value="completed">{at.statuses.completed}</option>
          <option value="dropped">{at.statuses.dropped}</option>
        </select>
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
          });
        }}
      >
        {at.saveToListBtn}
      </button>
    </div>
  );
}
