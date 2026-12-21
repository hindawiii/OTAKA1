import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Gauge,
  Play,
  RotateCcw,
  Undo2,
  Volume2,
  X,
} from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import { speak, speakSlow } from "@/lib/speak";
import {
  evaluateDrawnStrokes,
  getStrokeDeck,
  type StrokeDeckKind,
  type StrokeEvaluation,
  type StrokePoint,
} from "@/lib/jp-strokes";

export interface JpStrokeCanvasDrillProps {
  initialDeck?: StrokeDeckKind;
  initialItemId?: string;
  practicedIds: ReadonlySet<string>;
  onClose: () => void;
  onPracticeItem: (itemId: string) => void;
}

const DECK_TABS: readonly StrokeDeckKind[] = ["kanji", "hiragana", "katakana"];

function drawStrokesToCanvas(
  canvas: HTMLCanvasElement,
  strokes: readonly (readonly StrokePoint[])[],
  activeStroke: readonly StrokePoint[],
  inkColor: string,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  const cssSize = Math.max(200, Math.round(rect.width || 280));
  const dpr = typeof window !== "undefined" ? Math.min(2.5, window.devicePixelRatio || 1) : 1;
  const targetPx = Math.round(cssSize * dpr);

  if (canvas.width !== targetPx || canvas.height !== targetPx) {
    canvas.width = targetPx;
    canvas.height = targetPx;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssSize, cssSize);

  const scale = cssSize / 100;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = Math.max(5.5, cssSize * 0.032);

  const renderStroke = (pts: readonly StrokePoint[]) => {
    if (pts.length === 0) return;
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0][0] * scale, pts[0][1] * scale, ctx.lineWidth * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = inkColor;
      ctx.fill();
      return;
    }

    ctx.beginPath();
    ctx.moveTo(pts[0][0] * scale, pts[0][1] * scale);
    for (let i = 1; i < pts.length - 1; i++) {
      const midX = ((pts[i][0] + pts[i + 1][0]) / 2) * scale;
      const midY = ((pts[i][1] + pts[i + 1][1]) / 2) * scale;
      ctx.quadraticCurveTo(pts[i][0] * scale, pts[i][1] * scale, midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0] * scale, last[1] * scale);
    ctx.stroke();
  };

  for (const s of strokes) {
    renderStroke(s);
  }
  if (activeStroke.length > 0) {
    renderStroke(activeStroke);
  }
}

export default function JpStrokeCanvasDrill({
  initialDeck = "kanji",
  initialItemId,
  practicedIds,
  onClose,
  onPracticeItem,
}: JpStrokeCanvasDrillProps) {
  const { locale, dir, dict } = useI18n();
  const lr = dict.rooms.languageRoom;
  const st = lr.jpStroke;
  const d = lr.jpDrills;

  const [deck, setDeck] = useState<StrokeDeckKind>(initialDeck);
  const items = useMemo(() => getStrokeDeck(deck), [deck]);

  const [index, setIndex] = useState<number>(() => {
    if (!initialItemId) return 0;
    const found = getStrokeDeck(initialDeck).findIndex((item) => item.id === initialItemId);
    return found >= 0 ? found : 0;
  });

  const [userStrokes, setUserStrokes] = useState<StrokePoint[][]>([]);
  const activeStrokeRef = useRef<StrokePoint[]>([]);
  const drawingRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [showGuide, setShowGuide] = useState(true);
  const [animatingStep, setAnimatingStep] = useState<number | null>(null);
  const [evaluation, setEvaluation] = useState<StrokeEvaluation | null>(null);

  const current = items[index] ?? items[0];

  const resetCanvasState = useCallback(() => {
    activeStrokeRef.current = [];
    drawingRef.current = false;
    setUserStrokes([]);
    setEvaluation(null);
  }, []);

  const handleSelectDeck = (nextDeck: StrokeDeckKind) => {
    if (nextDeck === deck) return;
    setDeck(nextDeck);
    setIndex(0);
    setAnimatingStep(null);
    resetCanvasState();
  };

  const handleStepChar = (delta: number) => {
    if (items.length === 0) return;
    setIndex((prev) => (prev + delta + items.length) % items.length);
    setAnimatingStep(null);
    resetCanvasState();
  };

  const resolveInkColor = useCallback(() => {
    if (typeof window === "undefined" || !canvasRef.current) return "#0f172a";
    const val = window.getComputedStyle(canvasRef.current).getPropertyValue("--otk-text").trim();
    return val || "#0f172a";
  }, []);

  const redraw = useCallback(() => {
    if (!canvasRef.current) return;
    drawStrokesToCanvas(canvasRef.current, userStrokes, activeStrokeRef.current, resolveInkColor());
  }, [userStrokes, resolveInkColor]);

  useEffect(() => {
    redraw();
  }, [redraw, current?.id]);

  // Step-by-step animated stroke-order guide timer
  useEffect(() => {
    if (animatingStep === null || !current) return;
    const totalStrokes = current.strokes.length;
    if (animatingStep >= totalStrokes) {
      const doneTimer = window.setTimeout(() => setAnimatingStep(null), 650);
      return () => window.clearTimeout(doneTimer);
    }
    const timer = window.setTimeout(() => {
      setAnimatingStep((prev) => (prev === null ? null : prev + 1));
    }, 800);
    return () => window.clearTimeout(timer);
  }, [animatingStep, current]);

  const toNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100));
    return [x, y];
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    setEvaluation(null);
    activeStrokeRef.current = [toNormalizedPoint(e)];
    redraw();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const nextPt = toNormalizedPoint(e);
    const pts = activeStrokeRef.current;
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(nextPt[0] - last[0], nextPt[1] - last[1]) >= 1.2) {
      pts.push(nextPt);
      redraw();
    }
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = [];
    if (finished.length > 0) {
      setUserStrokes((prev) => [...prev, [...finished]]);
    } else {
      redraw();
    }
  };

  const handleUndo = () => {
    setEvaluation(null);
    setUserStrokes((prev) => prev.slice(0, -1));
  };

  const handleCheck = () => {
    if (!current) return;
    const result = evaluateDrawnStrokes(userStrokes, current);
    setEvaluation(result);
    if (result.feedbackKind === "great" || result.feedbackKind === "close") {
      onPracticeItem(current.id);
      speak(current.speakText, "ja-JP");
    }
  };

  if (!current) return null;

  const isMastered = practicedIds.has(current.id);
  const PrevIcon = dir === "rtl" ? ChevronRight : ChevronLeft;
  const NextIcon = dir === "rtl" ? ChevronLeft : ChevronRight;

  const evalMessage = evaluation
    ? evaluation.feedbackKind === "empty"
      ? st.emptyCanvasMsg
      : evaluation.feedbackKind === "great"
        ? interpolate(st.greatMsg, {
            score: evaluation.scorePct,
            drawn: evaluation.drawnCount,
            expected: evaluation.expectedCount,
          })
        : evaluation.feedbackKind === "close"
          ? interpolate(st.closeMsg, {
              score: evaluation.scorePct,
              drawn: evaluation.drawnCount,
              expected: evaluation.expectedCount,
            })
          : interpolate(st.retryMsg, {
              score: evaluation.scorePct,
              drawn: evaluation.drawnCount,
              expected: evaluation.expectedCount,
            })
    : null;

  return (
    <div className="jpr-shell">
      <header className="jpd-header">
        <div className="jpd-header-top">
          <button
            type="button"
            className="jpr-icon-btn"
            aria-label={d.closeDrillAria}
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>

          <h1 className="jpd-title">{st.title}</h1>

          <span className="jpd-score-pill tabular-nums" dir="ltr">
            {index + 1}/{items.length}
          </span>
        </div>

        <div className="jpr-switcher" role="tablist" aria-label={st.deckSwitcherAria}>
          {DECK_TABS.map((deckKey) => (
            <button
              key={deckKey}
              type="button"
              role="tab"
              aria-selected={deck === deckKey}
              className={`jpr-switcher-tab ${deck === deckKey ? "active" : ""}`}
              onClick={() => handleSelectDeck(deckKey)}
            >
              {st.decks[deckKey]}
            </button>
          ))}
        </div>
      </header>

      {/* Target Glyph Prompt Strip */}
      <section className="jpk-target-bar">
        <div className="jpk-target-lead">
          <span className={`jpk-glyph-badge ${isMastered ? "is-done" : ""}`} dir="ltr" lang="ja">
            {current.ch}
          </span>
          <div className="jpk-target-meta">
            <div className="jpk-target-meaning">{locale === "en" ? current.en : current.ar}</div>
            <div className="jpk-target-sub tabular-nums">
              <span dir="ltr">{current.romaji}</span>
              <span aria-hidden="true"> · </span>
              <span>{interpolate(st.strokesCountLabel, { count: current.strokes.length })}</span>
            </div>
          </div>
        </div>

        <div className="jpk-target-audio">
          <button
            type="button"
            className="jpr-icon-btn"
            aria-label={d.listenButton}
            onClick={() => speak(current.speakText, "ja-JP")}
          >
            <Volume2 size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="jpr-icon-btn"
            aria-label={d.listenSlowButton}
            onClick={() => speakSlow(current.speakText, "ja-JP")}
          >
            <Gauge size={17} aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Interactive Drawing Stage */}
      <section className="jpk-stage-card">
        <div className="jpk-toolbar">
          <button
            type="button"
            className={`jpd-audio-chip ${animatingStep !== null ? "is-active" : ""}`}
            onClick={() => setAnimatingStep(0)}
          >
            <Play size={14} aria-hidden="true" />
            <span>{st.animateBtn}</span>
          </button>

          <button
            type="button"
            className="jpd-audio-chip"
            aria-pressed={showGuide}
            onClick={() => setShowGuide((g) => !g)}
          >
            {showGuide ? (
              <Eye size={14} aria-hidden="true" />
            ) : (
              <EyeOff size={14} aria-hidden="true" />
            )}
            <span>{showGuide ? st.hideGuideBtn : st.showGuideBtn}</span>
          </button>
        </div>

        <div className="jpk-board-wrap">
          <div className="jpk-board" dir="ltr">
            {/* Reference Crosshair Grid + Stroke Order SVG Guide */}
            <svg className="jpk-guide-svg" viewBox="0 0 100 100" aria-hidden="true">
              <line x1="50" y1="0" x2="50" y2="100" className="jpk-grid-line" />
              <line x1="0" y1="50" x2="100" y2="50" className="jpk-grid-line" />
              <rect x="1" y="1" width="98" height="98" rx="6" className="jpk-grid-frame" />

              {showGuide && (
                <text x="50" y="74" textAnchor="middle" className="jpk-ghost-glyph">
                  {current.ch}
                </text>
              )}

              {(showGuide || animatingStep !== null) &&
                current.strokes.map((stroke, idx) => {
                  const isAnimatingCurrent = animatingStep === idx;
                  const isAnimatingDone = animatingStep !== null && idx < animatingStep;
                  const startPt = stroke.points[0];
                  return (
                    <g key={idx}>
                      <path
                        d={stroke.d}
                        pathLength={100}
                        className={`jpk-vector-path ${
                          isAnimatingCurrent ? "is-active" : isAnimatingDone ? "is-done" : ""
                        }`}
                      />
                      {startPt && (
                        <g transform={`translate(${startPt[0]}, ${startPt[1]})`}>
                          <circle
                            r="4.2"
                            className={`jpk-step-dot ${isAnimatingCurrent ? "is-active" : ""}`}
                          />
                          <text
                            y="1.5"
                            textAnchor="middle"
                            className={`jpk-step-num ${isAnimatingCurrent ? "is-active" : ""}`}
                          >
                            {idx + 1}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
            </svg>

            {/* Pointer-Event HTML5 Canvas Ink Surface */}
            <canvas
              ref={canvasRef}
              className="jpk-canvas"
              aria-label={interpolate(st.canvasAria, { glyph: current.ch })}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
            />
          </div>

          <div className="jpk-strokes-meta tabular-nums">
            <span>
              {interpolate(st.drawnRatio, {
                drawn: userStrokes.length,
                expected: current.strokes.length,
              })}
            </span>
          </div>
        </div>

        {evalMessage && evaluation && (
          <div
            className={`jpd-feedback ${
              evaluation.feedbackKind === "great" || evaluation.feedbackKind === "close"
                ? "correct"
                : "wrong"
            }`}
            role="status"
          >
            <Check size={16} aria-hidden="true" />
            <span>{evalMessage}</span>
          </div>
        )}

        <div className="jpk-actions">
          <button
            type="button"
            className="jpp-btn-secondary"
            disabled={userStrokes.length === 0}
            onClick={handleUndo}
          >
            <Undo2 size={15} aria-hidden="true" />
            <span>{st.undoBtn}</span>
          </button>

          <button
            type="button"
            className="jpp-btn-secondary"
            disabled={userStrokes.length === 0}
            onClick={resetCanvasState}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>{d.writingClear}</span>
          </button>

          <button type="button" className="jpp-btn-primary" onClick={handleCheck}>
            <Check size={15} aria-hidden="true" />
            <span>{d.writingCheck}</span>
          </button>
        </div>
      </section>

      {/* Previous / Next Character Navigation */}
      <div className="jpd-actions-row">
        <button type="button" className="jpp-btn-secondary" onClick={() => handleStepChar(-1)}>
          <PrevIcon size={16} aria-hidden="true" />
          <span>{st.prevCharBtn}</span>
        </button>

        <button type="button" className="jpp-btn-primary" onClick={() => handleStepChar(1)}>
          <span>{st.nextCharBtn}</span>
          <NextIcon size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
