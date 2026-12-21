import { Check, ChevronLeft, Clock } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import {
  DRAWING_LESSONS,
  DRAWING_PHASES,
  getLessonsByPhase,
  type DrawingLesson,
} from "./drawing-curriculum";
import {
  computeDrawingPhaseStats,
  computeOverallDrawingProgress,
  type DrawingProgressState,
} from "@/lib/drawing-progress";

interface DrawingPathHubProps {
  progress: DrawingProgressState;
  onSelectLesson: (lesson: DrawingLesson) => void;
  onToggleLesson: (lessonId: string) => void;
}

export default function DrawingPathHub({
  progress,
  onSelectLesson,
  onToggleLesson,
}: DrawingPathHubProps) {
  const { locale, dict } = useI18n();
  const dp = dict.rooms.drawingPath;
  const completedSet = new Set(progress.completedLessonIds);
  const overall = computeOverallDrawingProgress(
    progress,
    DRAWING_LESSONS.map((l) => l.id),
  );

  return (
    <div className="drw-path">
      <div className="drw-overview-card">
        <div className="drw-overview-head">
          <span className="drw-overview-label">{dp.progressLabel}</span>
          <span className="drw-overview-pct tabular-nums">
            {interpolate(dp.lessonsCount, { done: overall.done, total: overall.total })} ·{" "}
            {overall.pct}%
          </span>
        </div>
        <div
          className="drw-bar-track"
          role="progressbar"
          aria-valuenow={overall.pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={dp.progressLabel}
        >
          <span className="drw-bar-fill" style={{ width: `${overall.pct}%` }} />
        </div>
      </div>

      <div className="drw-timeline">
        {DRAWING_PHASES.map((phase) => {
          const lessons = getLessonsByPhase(phase.id);
          const stats = computeDrawingPhaseStats(
            progress,
            lessons.map((l) => l.id),
          );
          const phaseTitle = locale === "ar" ? phase.titleAr : phase.titleEn;
          const phaseSub = locale === "ar" ? phase.subtitleAr : phase.subtitleEn;

          return (
            <section
              key={phase.id}
              className={`drw-phase accent-${phase.accentKey}${stats.stars === 3 ? " is-complete" : ""}`}
              aria-label={phaseTitle}
            >
              <div className="drw-phase-rail" aria-hidden="true">
                <span className="drw-phase-node tabular-nums">
                  {String(phase.order).padStart(2, "0")}
                </span>
                <span className="drw-phase-line" />
              </div>

              <div className="drw-phase-body">
                <div className="drw-phase-head">
                  <div className="drw-phase-title-wrap">
                    <div className="drw-phase-kicker-row">
                      <span className="drw-phase-num tabular-nums">
                        {interpolate(dp.phaseLabel, { num: phase.order })}
                      </span>
                      <span className="drw-phase-method" dir="ltr">
                        {phase.methodTag}
                      </span>
                      {stats.stars === 3 && (
                        <span className="drw-phase-done-pill">{dp.allDoneBadge}</span>
                      )}
                    </div>
                    <h3 className="drw-phase-title">{phaseTitle}</h3>
                    <p className="drw-phase-sub">{phaseSub}</p>
                  </div>

                  <div className="drw-phase-meta">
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

                <div className="drw-lesson-list">
                  {lessons.map((lesson) => {
                    const isDone = completedSet.has(lesson.id);
                    const title = locale === "ar" ? lesson.titleAr : lesson.titleEn;
                    const goal = locale === "ar" ? lesson.goalAr : lesson.goalEn;

                    return (
                      <div key={lesson.id} className={`drw-lesson-row${isDone ? " is-done" : ""}`}>
                        <button
                          type="button"
                          className={`drw-check-btn${isDone ? " is-done" : ""}`}
                          onClick={() => onToggleLesson(lesson.id)}
                          aria-label={`${dp.toggleDoneAria}: ${title}`}
                          aria-pressed={isDone}
                        >
                          {isDone && <Check size={14} strokeWidth={2.6} />}
                        </button>

                        <button
                          type="button"
                          className="drw-lesson-open"
                          onClick={() => onSelectLesson(lesson)}
                        >
                          <div className="drw-lesson-text">
                            <span className="drw-lesson-title">{title}</span>
                            <span className="drw-lesson-goal">{goal}</span>
                          </div>
                          <div className="drw-lesson-end">
                            <span className="drw-lesson-time tabular-nums">
                              <Clock size={12} aria-hidden="true" />
                              {interpolate(dp.minutesUnit, { count: lesson.minutes })}
                            </span>
                            <ChevronLeft
                              size={15}
                              className="ogd-rtl-flip drw-lesson-chevron"
                              aria-hidden="true"
                            />
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
