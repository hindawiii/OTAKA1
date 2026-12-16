import { Check } from "lucide-react";

type RankMilestoneTrackProps = {
  progressPct: number;
  isMaxTier?: boolean;
  ariaLabel?: string;
};

const MILESTONE_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

export default function RankMilestoneTrack({
  progressPct,
  isMaxTier = false,
  ariaLabel,
}: RankMilestoneTrackProps) {
  const safePct = Math.min(100, Math.max(0, Math.round(progressPct)));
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
      <div className="ogd-level-bar-track" aria-hidden="true">
        <div
          className="ogd-level-bar-fill"
          style={{ width: safePct > 0 ? `calc(${safePct}% - 6px)` : "0px" }}
        />
        <div className="ogd-milestone-dots">
          {MILESTONE_STEPS.map((threshold, idx) => {
            const isFilled = isComplete || safePct >= threshold;
            const isCurrent = !isComplete && safePct > 0 && idx === activeStepIndex;
            const dotClass = isFilled ? "is-filled" : isCurrent ? "is-current" : "is-empty";
            return <span key={threshold} className={`ogd-milestone-dot ${dotClass}`} />;
          })}
        </div>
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
