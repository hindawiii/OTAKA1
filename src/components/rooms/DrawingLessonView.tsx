import { AlertTriangle, Check, ChevronLeft, ChevronRight, Target, Timer } from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { DRAWING_LESSONS, DRAWING_PHASES, type DrawingLesson } from "./drawing-curriculum";

interface DrawingLessonViewProps {
  lesson: DrawingLesson;
  isDone: boolean;
  onBack: () => void;
  onToggleDone: (lessonId: string) => void;
  onNavigate: (lesson: DrawingLesson) => void;
  onStartDrill: (lesson: DrawingLesson) => void;
}

export default function DrawingLessonView({
  lesson,
  isDone,
  onBack,
  onToggleDone,
  onNavigate,
  onStartDrill,
}: DrawingLessonViewProps) {
  const { locale, dict } = useI18n();
  const dp = dict.rooms.drawingPath;

  const currentIdx = DRAWING_LESSONS.findIndex((item) => item.id === lesson.id);
  const prevLesson = currentIdx > 0 ? DRAWING_LESSONS[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < DRAWING_LESSONS.length - 1
      ? DRAWING_LESSONS[currentIdx + 1]
      : null;

  const phase = DRAWING_PHASES.find((p) => p.id === lesson.phaseId);
  const title = locale === "ar" ? lesson.titleAr : lesson.titleEn;
  const goal = locale === "ar" ? lesson.goalAr : lesson.goalEn;
  const steps = locale === "ar" ? lesson.stepsAr : lesson.stepsEn;
  const mistake = locale === "ar" ? lesson.mistakeAr : lesson.mistakeEn;
  const drillPrompt = locale === "ar" ? lesson.drillPromptAr : lesson.drillPromptEn;
  const recommendedLabel =
    lesson.recommendedSec >= 60
      ? interpolate(dp.minutesUnit, { count: Math.round(lesson.recommendedSec / 60) })
      : interpolate(dp.secondsShort, { count: lesson.recommendedSec });

  return (
    <article className="drw-lesson-view">
      <div className="drw-lesson-topbar">
        <button type="button" className="drw-back-btn" onClick={onBack}>
          <ChevronRight size={16} className="ogd-rtl-flip" aria-hidden="true" />
          <span>{dp.backToPath}</span>
        </button>
        <span className="drw-lesson-counter tabular-nums">
          {currentIdx + 1} / {DRAWING_LESSONS.length}
        </span>
      </div>

      <header className="drw-lesson-hero">
        <div className="drw-phase-kicker-row">
          {phase && (
            <span className="drw-phase-num tabular-nums">
              {interpolate(dp.phaseLabel, { num: phase.order })}
            </span>
          )}
          <span className="drw-phase-method" dir="ltr">
            {lesson.sourceLabel}
          </span>
          <span className="drw-time-badge tabular-nums">
            {interpolate(dp.minutesUnit, { count: lesson.minutes })}
          </span>
        </div>
        <h2 className="drw-lesson-hero-title">{title}</h2>
      </header>

      <section className="drw-card">
        <h3 className="drw-card-heading">{dp.goalTitle}</h3>
        <p className="drw-card-copy">{goal}</p>
      </section>

      <section className="drw-card drw-card-steps">
        <h3 className="drw-card-heading">{dp.stepsTitle}</h3>
        <ol className="drw-steps-list">
          {steps.map((step, idx) => (
            <li key={step} className="drw-step-item">
              <span className="drw-step-num tabular-nums" aria-hidden="true">
                {idx + 1}
              </span>
              <span className="drw-step-text">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="drw-card drw-card-warning">
        <h3 className="drw-card-heading">
          <AlertTriangle size={15} aria-hidden="true" />
          <span>{dp.mistakeTitle}</span>
        </h3>
        <p className="drw-card-copy">{mistake}</p>
      </section>

      <section className="drw-card drw-card-drill">
        <div className="drw-drill-head">
          <h3 className="drw-card-heading">
            <Target size={15} aria-hidden="true" />
            <span>{dp.drillTitle}</span>
          </h3>
          <span className="drw-time-badge tabular-nums">
            {interpolate(dp.recommendedTime, { time: recommendedLabel })}
          </span>
        </div>
        <p className="drw-card-copy">{drillPrompt}</p>
        <button type="button" className="drw-drill-launch-btn" onClick={() => onStartDrill(lesson)}>
          <Timer size={15} aria-hidden="true" />
          <span>{dp.startLessonTimer}</span>
        </button>
      </section>

      <button
        type="button"
        className={`drw-complete-cta${isDone ? " is-done" : ""}`}
        onClick={() => onToggleDone(lesson.id)}
        aria-pressed={isDone}
      >
        <Check size={18} strokeWidth={2.4} aria-hidden="true" />
        <span>{isDone ? dp.completedLabel : dp.markDone}</span>
      </button>

      <nav className="drw-lesson-nav" aria-label={title}>
        {prevLesson ? (
          <button type="button" className="drw-nav-btn" onClick={() => onNavigate(prevLesson)}>
            <ChevronRight size={16} className="ogd-rtl-flip" aria-hidden="true" />
            <span>{dp.prevLesson}</span>
          </button>
        ) : (
          <span />
        )}
        {nextLesson && (
          <button
            type="button"
            className="drw-nav-btn is-next"
            onClick={() => onNavigate(nextLesson)}
          >
            <span>{dp.nextLesson}</span>
            <ChevronLeft size={16} className="ogd-rtl-flip" aria-hidden="true" />
          </button>
        )}
      </nav>
    </article>
  );
}
