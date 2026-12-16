import { Check } from "lucide-react";

type RankMilestoneTrackProps = {
  progressPct: number;
  isMaxTier?: boolean;
  ariaLabel?: string;
};

const MILESTONE_SEGMENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export default function RankMilestoneTrack({
  progressPct,
  isMaxTier = false,
  ariaLabel,
}: RankMilestoneTrackProps) {
  const numericPct = Number.isFinite(progressPct) ? progressPct : 0;
  const safePct = Math.min(100, Math.max(0, Math.round(numericPct)));
  const isComplete = isMaxTier || safePct >= 100;
  const activeStepIndex = isComplete ? 9 : Math.min(9, Math.floor(safePct / 10));

  return (
    <div
      className={`ogd-milestone-rail ${isComplete ? "is-complete" : ""}`.trim()}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safePct}
      aria-label={ariaLabel}
    >
      <div className="ogd-milestone-segments" aria-hidden="true">
        {MILESTONE_SEGMENTS.map((idx) => {
          const segmentStart = idx * 10;
          const fillPct = isComplete
            ? 100
            : Math.max(0, Math.min(100, (safePct - segmentStart) * 10));
          const isFilled = fillPct >= 100;
          const isActive = !isFilled && fillPct > 0;
          const isCurrent = !isComplete && fillPct === 0 && idx === activeStepIndex;
          const stateClass = isFilled
            ? "is-filled"
            : isActive
              ? "is-active"
              : isCurrent
                ? "is-current"
                : "is-empty";

          return (
            <span key={segmentStart} className={`ogd-milestone-seg ${stateClass}`}>
              {fillPct > 0 && (
                <span className="ogd-milestone-seg-fill" style={{ width: `${fillPct}%` }} />
              )}
            </span>
          );
        })}
      </div>

      <span
        className={`ogd-milestone-goal ${isComplete ? "is-complete" : ""}`.trim()}
        aria-hidden="true"
      >
        {isComplete ? (
          <Check size={12} strokeWidth={3} />
        ) : (
          <span className="ogd-milestone-goal-core" />
        )}
      </span>
    </div>
  );
}
