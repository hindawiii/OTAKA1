import { CheckCircle2, Clock, Flame, Layers, Timer } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import {
  computeDrawingPhaseStats,
  computeOverallDrawingProgress,
  getLastDaysActivity,
  type DrawingProgressState,
} from "@/lib/drawing-progress";
import {
  DRAWING_LESSONS,
  DRAWING_PHASES,
  DRAWING_SUBJECT_PROMPTS,
  getLessonsByPhase,
} from "./drawing-curriculum";

interface DrawingProgressViewProps {
  progress: DrawingProgressState;
  onOpenTimer: () => void;
}

function formatDayShort(dateKey: string, locale: "ar" | "en"): string {
  const parts = dateKey.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return dateKey;
  const date = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en", { weekday: "short" }).format(
      date,
    );
  } catch {
    return dateKey.slice(5);
  }
}

export default function DrawingProgressView({ progress, onOpenTimer }: DrawingProgressViewProps) {
  const { locale, dict } = useI18n();
  const ds = dict.rooms.drawingStats;
  const dp = dict.rooms.drawingPath;

  const overall = computeOverallDrawingProgress(
    progress,
    DRAWING_LESSONS.map((l) => l.id),
  );
  const weekActivity = getLastDaysActivity(progress, 7);
  const recentSessions = [...progress.sessions].reverse().slice(0, 6);

  const formatDuration = (sec: number) => {
    if (sec >= 60) {
      return interpolate(dp.minutesUnit, { count: Math.round(sec / 60) });
    }
    return interpolate(dp.secondsShort, { count: sec });
  };

  return (
    <div className="drw-stats-wrap">
      <div className="drw-kpi-grid">
        <div className="drw-kpi-card accent-coral">
          <span className="drw-kpi-icon" aria-hidden="true">
            <Flame size={16} />
          </span>
          <span className="drw-kpi-val tabular-nums">
            {interpolate(ds.daysUnit, { count: overall.currentStreak })}
          </span>
          <span className="drw-kpi-label">{ds.streakLabel}</span>
          <span className="drw-kpi-sub tabular-nums">
            {interpolate(ds.streakBest, { count: overall.bestStreak })}
          </span>
        </div>

        <div className="drw-kpi-card accent-purple">
          <span className="drw-kpi-icon" aria-hidden="true">
            <Clock size={16} />
          </span>
          <span className="drw-kpi-val tabular-nums">
            {interpolate(dp.minutesUnit, { count: overall.totalMinutes })}
          </span>
          <span className="drw-kpi-label">{ds.minutesLabel}</span>
        </div>

        <div className="drw-kpi-card accent-sky">
          <span className="drw-kpi-icon" aria-hidden="true">
            <Layers size={16} />
          </span>
          <span className="drw-kpi-val tabular-nums">{overall.sessionsCount}</span>
          <span className="drw-kpi-label">{ds.sessionsLabel}</span>
        </div>

        <div className="drw-kpi-card accent-green">
          <span className="drw-kpi-icon" aria-hidden="true">
            <CheckCircle2 size={16} />
          </span>
          <span className="drw-kpi-val tabular-nums">
            {overall.done} / {overall.total}
          </span>
          <span className="drw-kpi-label">{ds.lessonsLabel}</span>
        </div>
      </div>

      <section className="drw-card">
        <h3 className="drw-card-heading">{ds.weekTitle}</h3>
        <div className="drw-heatmap-grid">
          {weekActivity.map((day) => {
            const mins = Math.round(day.seconds / 60);
            const label = day.seconds > 0 ? interpolate(dp.minutesUnit, { count: mins || 1 }) : "0";
            return (
              <div key={day.dateKey} className="drw-heat-col" title={`${day.dateKey}: ${label}`}>
                <span className={`drw-heat-cell level-${day.level}`} aria-hidden="true" />
                <span className="drw-heat-day">{formatDayShort(day.dateKey, locale)}</span>
                <span className="drw-heat-val tabular-nums">{label}</span>
              </div>
            );
          })}
        </div>
        {overall.sessionsCount === 0 && (
          <div className="drw-empty-inline">
            <p className="drw-empty-copy">{ds.weekEmpty}</p>
            <button type="button" className="drw-drill-launch-btn" onClick={onOpenTimer}>
              <Timer size={15} aria-hidden="true" />
              <span>{ds.startFirstDrill}</span>
            </button>
          </div>
        )}
      </section>

      <section className="drw-card">
        <h3 className="drw-card-heading">{ds.phasesTitle}</h3>
        <div className="drw-phase-summary-list">
          {DRAWING_PHASES.map((phase) => {
            const lessons = getLessonsByPhase(phase.id);
            const stats = computeDrawingPhaseStats(
              progress,
              lessons.map((l) => l.id),
            );
            const title = locale === "ar" ? phase.titleAr : phase.titleEn;
            return (
              <div key={phase.id} className="drw-phase-summary-item">
                <div className="drw-phase-summary-head">
                  <span className="drw-phase-summary-title">{title}</span>
                  <div className="drw-phase-summary-end">
                    <div className="drw-phase-bars" aria-hidden="true">
                      {[1, 2, 3].map((n) => (
                        <span
                          key={n}
                          className={n <= stats.stars ? "drw-phase-bar filled" : "drw-phase-bar"}
                        />
                      ))}
                    </div>
                    <span className="drw-phase-count tabular-nums">
                      {stats.done} / {stats.total}
                    </span>
                  </div>
                </div>
                <div className="drw-bar-track">
                  <span className="drw-bar-fill" style={{ width: `${stats.pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="drw-card">
        <h3 className="drw-card-heading">{ds.recentTitle}</h3>
        {recentSessions.length === 0 ? (
          <p className="drw-empty-copy">{ds.recentEmpty}</p>
        ) : (
          <ul className="drw-session-list">
            {recentSessions.map((session) => {
              const prompt = session.promptId
                ? DRAWING_SUBJECT_PROMPTS.find((p) => p.id === session.promptId)
                : undefined;
              const promptLabel = prompt
                ? locale === "ar"
                  ? prompt.titleAr
                  : prompt.titleEn
                : session.mode === "class"
                  ? ds.modeClassBadge
                  : ds.freeSketchLabel;

              return (
                <li key={session.id} className="drw-session-row">
                  <div className="drw-session-info">
                    <span className="drw-session-title">{promptLabel}</span>
                    <span className="drw-session-meta tabular-nums">
                      {session.dateKey} ·{" "}
                      {session.mode === "class" ? ds.modeClassBadge : ds.modeSingleBadge}
                    </span>
                  </div>
                  <span className="drw-time-badge tabular-nums">
                    {formatDuration(session.durationSec)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
