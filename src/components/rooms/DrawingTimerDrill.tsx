import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { interpolate, useI18n } from "@/lib/i18n";
import {
  toLocalDateKey,
  type DrawingProgressState,
  type DrawingSessionMode,
} from "@/lib/drawing-progress";
import {
  DRAWING_CLASS_SEQUENCE,
  DRAWING_SUBJECT_PROMPTS,
  DRAWING_TIMER_PRESETS,
  type DrawingPromptCategory,
} from "./drawing-curriculum";

interface FlatClassPose {
  seconds: number;
  labelAr: string;
  labelEn: string;
}

const FLAT_CLASS_POSES: FlatClassPose[] = DRAWING_CLASS_SEQUENCE.flatMap((step) =>
  Array.from({ length: step.count }, () => ({
    seconds: step.seconds,
    labelAr: step.labelAr,
    labelEn: step.labelEn,
  })),
);

const RING_SIZE = 188;
const RING_STROKE = 9;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function playSoftChime(enabled: boolean): void {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
    setTimeout(() => ctx.close().catch(() => {}), 550);
  } catch {
    // Audio playback may be restricted by browser policy
  }
}

interface DrawingTimerDrillProps {
  progress: DrawingProgressState;
  initialPresetSec?: number;
  initialCustomPrompt?: { title: string; cue?: string } | null;
  onLogSession: (durationSec: number, mode: DrawingSessionMode, promptId?: string) => void;
}

type CategoryFilter = "all" | DrawingPromptCategory;

export default function DrawingTimerDrill({
  progress,
  initialPresetSec,
  initialCustomPrompt,
  onLogSession,
}: DrawingTimerDrillProps) {
  const { locale, dict } = useI18n();
  const dt = dict.rooms.drawingTimer;
  const dp = dict.rooms.drawingPath;

  const [mode, setMode] = useState<DrawingSessionMode>("single");
  const [selectedPresetSec, setSelectedPresetSec] = useState<number>(
    initialPresetSec && DRAWING_TIMER_PRESETS.some((p) => p.seconds === initialPresetSec)
      ? initialPresetSec
      : 60,
  );
  const [classIdx, setClassIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number>(
    initialPresetSec && DRAWING_TIMER_PRESETS.some((p) => p.seconds === initialPresetSec)
      ? initialPresetSec
      : 60,
  );
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [promptIdx, setPromptIdx] = useState(0);
  const [useCustomPrompt, setUseCustomPrompt] = useState(Boolean(initialCustomPrompt));
  const [savedBanner, setSavedBanner] = useState<{
    durationSec: number;
    isClassDone: boolean;
  } | null>(null);

  const accumulatedSecRef = useRef(0);

  // Sync preset when user launches timer directly from a lesson
  useEffect(() => {
    if (initialPresetSec && DRAWING_TIMER_PRESETS.some((p) => p.seconds === initialPresetSec)) {
      setMode("single");
      setSelectedPresetSec(initialPresetSec);
      setTimeLeft(initialPresetSec);
      setIsRunning(false);
      setHasStarted(false);
      accumulatedSecRef.current = 0;
      setSavedBanner(null);
    }
    if (initialCustomPrompt) {
      setUseCustomPrompt(true);
    }
  }, [initialPresetSec, initialCustomPrompt]);

  const filteredPrompts = useMemo(
    () =>
      category === "all"
        ? DRAWING_SUBJECT_PROMPTS
        : DRAWING_SUBJECT_PROMPTS.filter((p) => p.category === category),
    [category],
  );

  const activePrompt = filteredPrompts[promptIdx % Math.max(1, filteredPrompts.length)];
  const currentPose = FLAT_CLASS_POSES[classIdx];
  const targetDuration = mode === "class" ? (currentPose?.seconds ?? 30) : selectedPresetSec;

  const formatShortDuration = useCallback(
    (sec: number) => {
      if (sec >= 60) {
        return interpolate(dp.minutesUnit, { count: Math.round(sec / 60) });
      }
      return interpolate(dp.secondsShort, { count: sec });
    },
    [dp.minutesUnit, dp.secondsShort],
  );

  const advancePose = useCallback(
    (isNaturalComplete: boolean) => {
      if (mode === "single") {
        setIsRunning(false);
        setHasStarted(false);
        const logged = isNaturalComplete ? selectedPresetSec : accumulatedSecRef.current;
        if (logged >= 5) {
          onLogSession(logged, "single", useCustomPrompt ? undefined : activePrompt?.id);
          setSavedBanner({ durationSec: logged, isClassDone: false });
        }
        accumulatedSecRef.current = 0;
        setTimeLeft(selectedPresetSec);
        playSoftChime(soundOn);
        return;
      }

      // Class Mode progression
      const elapsedForPose = isNaturalComplete
        ? (currentPose?.seconds ?? 30)
        : (currentPose?.seconds ?? 30) - timeLeft;
      accumulatedSecRef.current += Math.max(0, elapsedForPose);

      const nextIdx = classIdx + 1;
      if (nextIdx >= FLAT_CLASS_POSES.length) {
        setIsRunning(false);
        setHasStarted(false);
        const total = accumulatedSecRef.current;
        if (total >= 5) {
          onLogSession(total, "class");
          setSavedBanner({ durationSec: total, isClassDone: true });
        }
        accumulatedSecRef.current = 0;
        setClassIdx(0);
        setTimeLeft(FLAT_CLASS_POSES[0]?.seconds ?? 30);
        playSoftChime(soundOn);
        return;
      }

      playSoftChime(soundOn);
      setClassIdx(nextIdx);
      setTimeLeft(FLAT_CLASS_POSES[nextIdx]?.seconds ?? 30);
      setPromptIdx((prev) => prev + 1);
    },
    [
      mode,
      selectedPresetSec,
      classIdx,
      currentPose,
      timeLeft,
      soundOn,
      useCustomPrompt,
      activePrompt,
      onLogSession,
    ],
  );

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => advancePose(true), 0);
          return 0;
        }
        if (mode === "single") {
          accumulatedSecRef.current += 1;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, mode, advancePose]);

  const handleModeSwitch = (nextMode: DrawingSessionMode) => {
    setMode(nextMode);
    setIsRunning(false);
    setHasStarted(false);
    accumulatedSecRef.current = 0;
    setSavedBanner(null);
    if (nextMode === "class") {
      setClassIdx(0);
      setTimeLeft(FLAT_CLASS_POSES[0]?.seconds ?? 30);
    } else {
      setTimeLeft(selectedPresetSec);
    }
  };

  const handlePresetPick = (seconds: number) => {
    setSelectedPresetSec(seconds);
    setTimeLeft(seconds);
    setIsRunning(false);
    setHasStarted(false);
    accumulatedSecRef.current = 0;
    setSavedBanner(null);
  };

  const handleStartPause = () => {
    setSavedBanner(null);
    if (!isRunning) {
      setHasStarted(true);
      setIsRunning(true);
    } else {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setHasStarted(false);
    accumulatedSecRef.current = 0;
    if (mode === "class") {
      setClassIdx(0);
      setTimeLeft(FLAT_CLASS_POSES[0]?.seconds ?? 30);
    } else {
      setTimeLeft(selectedPresetSec);
    }
  };

  const handleShufflePrompt = () => {
    setUseCustomPrompt(false);
    setPromptIdx((prev) => (prev + 1) % Math.max(1, filteredPrompts.length));
  };

  const progressRatio =
    targetDuration > 0 ? Math.max(0, Math.min(1, timeLeft / targetDuration)) : 0;
  const strokeOffset = RING_CIRCUMFERENCE * (1 - progressRatio);
  const todaySeconds = progress.dailySeconds[toLocalDateKey()] ?? 0;

  const categories: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: dt.allCategories },
    { id: "gesture", label: dt.categories.gesture },
    { id: "faces", label: dt.categories.faces },
    { id: "hands", label: dt.categories.hands },
    { id: "props", label: dt.categories.props },
    { id: "hair-clothes", label: dt.categories.hairClothes },
  ];

  const activePromptTitle =
    useCustomPrompt && initialCustomPrompt
      ? initialCustomPrompt.title
      : activePrompt
        ? locale === "ar"
          ? activePrompt.titleAr
          : activePrompt.titleEn
        : "";
  const activePromptCue =
    useCustomPrompt && initialCustomPrompt
      ? initialCustomPrompt.cue
      : activePrompt
        ? locale === "ar"
          ? activePrompt.cueAr
          : activePrompt.cueEn
        : "";

  return (
    <div className="drw-timer-wrap">
      <div className="drw-mode-switcher" role="tablist" aria-label={dp.tabTimer}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "single"}
          className={`drw-mode-btn${mode === "single" ? " active" : ""}`}
          onClick={() => handleModeSwitch("single")}
        >
          {dt.modeSingle}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "class"}
          className={`drw-mode-btn${mode === "class" ? " active" : ""}`}
          onClick={() => handleModeSwitch("class")}
        >
          {dt.modeClass}
        </button>
      </div>

      {mode === "single" ? (
        <div className="drw-presets" role="group" aria-label={dt.modeSingle}>
          {DRAWING_TIMER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`drw-preset-btn tabular-nums${selectedPresetSec === preset.seconds ? " active" : ""}`}
              onClick={() => handlePresetPick(preset.seconds)}
            >
              {locale === "ar" ? preset.labelAr : preset.labelEn}
            </button>
          ))}
        </div>
      ) : (
        <div className="drw-class-banner">
          <div className="drw-class-banner-head">
            <span className="drw-class-step-pill tabular-nums">
              {interpolate(dt.stepOf, {
                current: classIdx + 1,
                total: FLAT_CLASS_POSES.length,
              })}
            </span>
            <span className="drw-class-stage">
              {currentPose ? (locale === "ar" ? currentPose.labelAr : currentPose.labelEn) : ""}
            </span>
          </div>
          <p className="drw-class-sub">{dt.classSubtitle}</p>
        </div>
      )}

      {savedBanner && (
        <div className="drw-saved-banner" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <div className="drw-saved-text">
            <strong>
              {savedBanner.isClassDone
                ? dt.classCompleted
                : interpolate(dt.sessionSaved, {
                    time: formatShortDuration(savedBanner.durationSec),
                  })}
            </strong>
            <span className="tabular-nums">
              {interpolate(dt.doneMinutesSummary, { time: formatShortDuration(todaySeconds) })}
            </span>
          </div>
        </div>
      )}

      <div className="drw-ring-stage">
        <div className="drw-ring-box">
          <svg
            className="drw-ring-svg"
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            aria-hidden="true"
          >
            <circle
              className="drw-ring-track"
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              strokeWidth={RING_STROKE}
            />
            <circle
              className={`drw-ring-progress${isRunning ? " is-running" : ""}`}
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              strokeWidth={RING_STROKE}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeOffset}
            />
          </svg>
          <div className="drw-ring-center">
            <span className="drw-clock-text tabular-nums">{formatClock(timeLeft)}</span>
            <span className="drw-clock-sub">
              {mode === "class" && currentPose
                ? locale === "ar"
                  ? currentPose.labelAr
                  : currentPose.labelEn
                : formatShortDuration(selectedPresetSec)}
            </span>
          </div>
        </div>

        <div className="drw-timer-actions">
          <button
            type="button"
            className="drw-ctrl-icon"
            onClick={() => setSoundOn((prev) => !prev)}
            aria-label={soundOn ? dt.soundOnAria : dt.soundOffAria}
            title={soundOn ? dt.soundOnAria : dt.soundOffAria}
          >
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button type="button" className="drw-ctrl-primary" onClick={handleStartPause}>
            {isRunning ? <Pause size={18} /> : <Play size={18} />}
            <span>{isRunning ? dt.pauseBtn : hasStarted ? dt.resumeBtn : dt.startBtn}</span>
          </button>

          {mode === "class" && hasStarted ? (
            <button
              type="button"
              className="drw-ctrl-icon"
              onClick={() => advancePose(false)}
              aria-label={dt.skipBtn}
              title={dt.skipBtn}
            >
              <SkipForward size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="drw-ctrl-icon"
              onClick={handleReset}
              aria-label={dt.resetBtn}
              title={dt.resetBtn}
            >
              <RotateCcw size={18} />
            </button>
          )}
        </div>
      </div>

      <section className="drw-prompt-card">
        <div className="drw-prompt-head">
          <span className="drw-prompt-label">
            {useCustomPrompt && initialCustomPrompt ? dt.customLessonPrompt : dt.promptLabel}
          </span>
          <button type="button" className="drw-shuffle-btn" onClick={handleShufflePrompt}>
            <Shuffle size={13} aria-hidden="true" />
            <span>{dt.nextPromptBtn}</span>
          </button>
        </div>

        <div className="drw-cat-pills" role="group" aria-label={dt.promptLabel}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`drw-cat-pill${!useCustomPrompt && category === cat.id ? " active" : ""}`}
              onClick={() => {
                setUseCustomPrompt(false);
                setCategory(cat.id);
                setPromptIdx(0);
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="drw-prompt-body">
          <h3 className="drw-prompt-title">{activePromptTitle}</h3>
          {activePromptCue && <p className="drw-prompt-cue">{activePromptCue}</p>}
        </div>
      </section>
    </div>
  );
}
