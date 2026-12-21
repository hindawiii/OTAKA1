import {
  Activity,
  BookOpen,
  ChevronLeft,
  Headphones,
  LayoutGrid,
  PenTool,
  Timer,
  X,
} from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import type { UnitDrillRecord } from "@/lib/language-progress";
import { getJpUnitText, type JpLearningUnit } from "./jp-units";

export type JpPracticeMode = "reading" | "listening" | "writing" | "memory" | "speed" | "test";

export interface JpPracticeHubProps {
  unit: JpLearningUnit;
  doneCount: number;
  drillRecord?: UnitDrillRecord;
  onClose: () => void;
  onOpenVocabulary: () => void;
  onSelectMode: (mode: JpPracticeMode) => void;
  onOpenStrokeCanvas?: () => void;
  onOpenConjugationDrill?: () => void;
}

const RING_RADIUS = 22;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function JpPracticeHub({
  unit,
  doneCount,
  drillRecord,
  onClose,
  onOpenVocabulary,
  onSelectMode,
  onOpenStrokeCanvas,
  onOpenConjugationDrill,
}: JpPracticeHubProps) {
  const { locale, dict } = useI18n();
  const p = dict.rooms.languageRoom.jpPractice;
  const unitText = getJpUnitText(unit, locale);

  const totalCount = unit.items.length;
  const pct = totalCount > 0 ? Math.min(100, Math.round((doneCount / totalCount) * 100)) : 0;
  const dashOffset = RING_CIRCUMFERENCE * (1 - pct / 100);

  const hasSpeedBest =
    typeof drillRecord?.speedBestScore === "number" &&
    typeof drillRecord?.speedBestTotal === "number";
  const bestLabel = hasSpeedBest
    ? `${drillRecord?.speedBestSeconds ?? 60}s · ${drillRecord?.speedBestScore}/${drillRecord?.speedBestTotal}`
    : p.noBestYet;

  const modes: {
    id: Exclude<JpPracticeMode, "speed" | "test">;
    tone: "teal" | "coral" | "gold" | "indigo";
    kanji: string;
    title: string;
    enLabel: string;
    sub: string;
    Icon: typeof BookOpen;
  }[] = [
    {
      id: "reading",
      tone: "teal",
      kanji: "読",
      title: p.readingTitle,
      enLabel: "Reading",
      sub: p.readingSub,
      Icon: BookOpen,
    },
    {
      id: "listening",
      tone: "coral",
      kanji: "聴",
      title: p.listeningTitle,
      enLabel: "Listening",
      sub: p.listeningSub,
      Icon: Headphones,
    },
    {
      id: "writing",
      tone: "gold",
      kanji: "書",
      title: p.writingTitle,
      enLabel: "Writing",
      sub: p.writingSub,
      Icon: PenTool,
    },
    {
      id: "memory",
      tone: "indigo",
      kanji: "記",
      title: p.memoryTitle,
      enLabel: "Memory",
      sub: p.memorySub,
      Icon: LayoutGrid,
    },
  ];

  return (
    <div className="jpr-shell">
      <div className="jpp-handle-row" aria-hidden="true">
        <span className="jpp-handle" />
      </div>

      {/* Top Chip + Close Button */}
      <div className="jpp-head-row">
        <span className="jpp-unit-chip">
          <span dir="ltr" lang="ja">
            {unit.jpLabel}
          </span>
          <span>· {unitText.title}</span>
        </span>

        <button type="button" className="jpr-icon-btn" aria-label={p.closeAria} onClick={onClose}>
          <X size={19} aria-hidden="true" />
        </button>
      </div>

      {/* Hero Progress Card with Circular SVG Ring */}
      <section className="jpp-hero-card">
        <div className="jpp-hero-text">
          <h1 className="jpp-hero-title">{p.headline}</h1>
          <p className="jpp-hero-sub tabular-nums">
            {interpolate(p.subtitle, { done: doneCount, total: totalCount })}
          </p>
        </div>

        <div className="jpp-ring-wrap" aria-label={`${pct}%`}>
          <svg className="jpp-ring-svg" viewBox="0 0 54 54">
            <circle className="jpp-ring-track" cx="27" cy="27" r={RING_RADIUS} />
            <circle
              className="jpp-ring-fill"
              cx="27"
              cy="27"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="jpp-ring-label tabular-nums" dir="ltr">
            {pct}%
          </span>
        </div>
      </section>

      {/* Full-width Vocabulary Row */}
      <button type="button" className="jpp-vocab-btn" onClick={onOpenVocabulary}>
        <span className="jpp-vocab-lead">
          <BookOpen size={17} className="jpp-vocab-icon" aria-hidden="true" />
          <span>
            {p.vocabularyBtn}
            {locale === "ar" && (
              <>
                {" "}
                ·{" "}
                <span className="jpp-vocab-en" dir="ltr">
                  Vocabulary
                </span>
              </>
            )}
          </span>
        </span>
        <ChevronLeft size={16} className="jpr-chev ogd-rtl-flip" aria-hidden="true" />
      </button>

      {onOpenStrokeCanvas && (
        <button type="button" className="jpk-entry-banner" onClick={onOpenStrokeCanvas}>
          <span className="jpp-vocab-lead">
            <PenTool size={17} className="jpp-vocab-icon" aria-hidden="true" />
            <span>{dict.rooms.languageRoom.jpStroke.openCanvasCta}</span>
          </span>
          <ChevronLeft size={16} className="jpr-chev ogd-rtl-flip" aria-hidden="true" />
        </button>
      )}

      {onOpenConjugationDrill && (
        <button type="button" className="jpk-entry-banner" onClick={onOpenConjugationDrill}>
          <span className="jpp-vocab-lead">
            <Activity size={17} className="jpp-vocab-icon" aria-hidden="true" />
            <span>{dict.rooms.languageRoom.jpGrammarDrill.openConjugationCta}</span>
          </span>
          <ChevronLeft size={16} className="jpr-chev ogd-rtl-flip" aria-hidden="true" />
        </button>
      )}

      {/* 2x2 Balanced Practice Mode Grid */}
      <section className="jpp-modes-grid" aria-label={p.modesAria}>
        {modes.map(({ id, tone, kanji, title, enLabel, sub, Icon }) => (
          <button
            key={id}
            type="button"
            className={`jpp-mode-card tone-${tone}`}
            onClick={() => onSelectMode(id)}
          >
            <div className="jpp-mode-top">
              <span className="jpp-mode-icon">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="jpp-mode-kanji" dir="ltr" lang="ja" aria-hidden="true">
                {kanji}
              </span>
            </div>

            <div className="jpp-mode-body">
              <div className="jpp-mode-title-row">
                <span className="jpp-mode-title">{title}</span>
                {locale === "ar" && (
                  <span className="jpp-mode-en" dir="ltr">
                    {enLabel}
                  </span>
                )}
              </div>
              <span className="jpp-mode-sub">{sub}</span>
            </div>
          </button>
        ))}
      </section>

      {/* Personal Best Strip + Side-by-Side Challenges */}
      <footer className="jpp-footer">
        <div className="jpp-best-strip">
          <span className="jpp-best-label">{p.personalBestLabel}</span>
          <span className="jpp-best-val tabular-nums" dir="ltr">
            {bestLabel}
          </span>
        </div>

        <div className="jpp-challenge-row">
          <button type="button" className="jpp-btn-secondary" onClick={() => onSelectMode("speed")}>
            <Timer size={16} aria-hidden="true" />
            <span>{p.speedChallengeBtn}</span>
          </button>

          <button type="button" className="jpp-btn-primary" onClick={() => onSelectMode("test")}>
            <span>{p.testYourselfBtn}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
