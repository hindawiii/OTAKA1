import { useI18n } from "@/lib/i18n";
import type { PitchAnalysis } from "@/lib/jp-pitch";

export interface JpPitchContourProps {
  analysis: PitchAnalysis;
  compact?: boolean;
  showPatternLabel?: boolean;
}

export default function JpPitchContour({
  analysis,
  compact = false,
  showPatternLabel = true,
}: JpPitchContourProps) {
  const { dict } = useI18n();
  const p = dict.rooms.languageRoom.jpPitch;

  const nodes = analysis.nodes;
  if (nodes.length === 0) return null;

  const stepW = compact ? 22 : 28;
  const highY = compact ? 8 : 9;
  const lowY = compact ? 20 : 23;
  const particleOffset = 1;
  const totalSlots = nodes.length + particleOffset;
  const svgWidth = totalSlots * stepW;
  const svgHeight = compact ? 28 : 32;

  const points: {
    x: number;
    y: number;
    level: "H" | "L";
    isDrop: boolean;
    isParticle?: boolean;
  }[] = nodes.map((node, i) => ({
    x: i * stepW + stepW / 2,
    y: node.level === "H" ? highY : lowY,
    level: node.level,
    isDrop: node.dropsAfter,
  }));

  points.push({
    x: nodes.length * stepW + stepW / 2,
    y: analysis.particleLevel === "H" ? highY : lowY,
    level: analysis.particleLevel,
    isDrop: false,
    isParticle: true,
  });

  const polylinePts = points.map((pt) => `${pt.x},${pt.y}`).join(" ");

  return (
    <div
      className={`jppitch-wrap ${compact ? "is-compact" : ""}`}
      dir="ltr"
      aria-label={`${p.patterns[analysis.pattern]} [${analysis.dropAfterMora}]`}
    >
      <div className="jppitch-graph">
        <svg
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="jppitch-svg"
          aria-hidden="true"
        >
          <polyline points={polylinePts} className="jppitch-line" />
          {points.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r={pt.isParticle ? 3 : compact ? 3.2 : 3.8}
              className={`jppitch-dot ${
                pt.isParticle
                  ? "is-particle"
                  : pt.isDrop
                    ? "is-drop"
                    : pt.level === "H"
                      ? "is-high"
                      : ""
              }`}
            />
          ))}
        </svg>

        <div className="jppitch-morae" style={{ width: `${svgWidth}px` }} lang="ja">
          {nodes.map((node, idx) => (
            <span
              key={idx}
              className={`jppitch-mora ${node.dropsAfter ? "has-drop" : ""}`}
              style={{ width: `${stepW}px` }}
            >
              {node.mora}
              {node.dropsAfter && (
                <span className="jppitch-drop-mark" aria-hidden="true">
                  ┐
                </span>
              )}
            </span>
          ))}
          <span className="jppitch-mora is-particle" style={{ width: `${stepW}px` }}>
            (が)
          </span>
        </div>
      </div>

      {showPatternLabel && (
        <span className="jppitch-tag tabular-nums">
          <span>[{analysis.dropAfterMora}]</span>
          <span>{p.patterns[analysis.pattern]}</span>
        </span>
      )}
    </div>
  );
}
