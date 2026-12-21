import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import BrandLogo from "../shared/BrandLogo";
import DragonEnsoEmblem from "./DragonEnsoEmblem";

const FIRST_OPEN_HOLD_MS = 1650;
const RELOAD_HOLD_MS = 980;
const REDUCED_MOTION_HOLD_MS = 220;
const SETTLE_MS = 700;
const FADE_DURATION_MS = 340;
const ART_FAILSAFE_MS = 650;
const SESSION_SEEN_KEY = "otk:splash-seen";

export const SPLASH_REPLAY_EVENT = "otk:replay-splash";

function isReloadVisit(): boolean {
  try {
    const navEntry = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    if (navEntry?.type === "reload") return true;
    return window.sessionStorage.getItem(SESSION_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markSplashSeen(): void {
  try {
    window.sessionStorage.setItem(SESSION_SEEN_KEY, "1");
  } catch {
    /* ignore storage unavailability */
  }
}

type RunConfig = {
  id: number;
  holdMs: number;
  reducedMotion: boolean;
};

export default function PwaSplashOverlay() {
  const { dict } = useI18n();
  const [phase, setPhase] = useState<"hidden" | "show" | "fade">("show");
  const [settled, setSettled] = useState(false);
  const [artReady, setArtReady] = useState(false);
  const [runConfig, setRunConfig] = useState<RunConfig | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const holdTimersRef = useRef<number[]>([]);
  const failsafeRef = useRef<number | null>(null);
  const activeRunRef = useRef(true);

  const handleArtReady = useCallback(() => {
    setArtReady(true);
  }, []);

  const clearHoldTimers = useCallback(() => {
    for (const id of holdTimersRef.current) {
      window.clearTimeout(id);
    }
    holdTimersRef.current = [];
  }, []);

  const clearAllTimers = useCallback(() => {
    clearHoldTimers();
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (failsafeRef.current !== null) {
      window.clearTimeout(failsafeRef.current);
      failsafeRef.current = null;
    }
  }, [clearHoldTimers]);

  const dismissNow = useCallback(() => {
    if (!activeRunRef.current) return;
    clearAllTimers();
    setPhase("fade");
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      activeRunRef.current = false;
      setPhase("hidden");
    }, FADE_DURATION_MS);
  }, [clearAllTimers]);

  const startSequence = useCallback(
    (forceFullDuration = false) => {
      if (typeof window === "undefined") return;
      clearAllTimers();

      const prefersReducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const reload = !forceFullDuration && isReloadVisit();
      markSplashSeen();

      const holdMs = prefersReducedMotion
        ? REDUCED_MOTION_HOLD_MS
        : reload
          ? RELOAD_HOLD_MS
          : FIRST_OPEN_HOLD_MS;

      activeRunRef.current = true;
      setPhase("show");
      setSettled(prefersReducedMotion);
      if (forceFullDuration) {
        setArtReady(false);
      }

      setRunConfig((prev) => ({
        id: (prev?.id ?? 0) + 1,
        holdMs,
        reducedMotion: prefersReducedMotion,
      }));

      failsafeRef.current = window.setTimeout(() => {
        failsafeRef.current = null;
        if (activeRunRef.current) setArtReady(true);
      }, ART_FAILSAFE_MS);
    },
    [clearAllTimers],
  );

  // Start the visible hold countdown only AFTER the dragon artwork is decoded/ready
  // so slow hydration never cuts into the visible rotation choreography.
  useEffect(() => {
    if (phase !== "show" || !artReady || !runConfig) return;
    clearHoldTimers();

    if (!runConfig.reducedMotion) {
      const tSettle = window.setTimeout(
        () => {
          if (activeRunRef.current) setSettled(true);
        },
        Math.min(SETTLE_MS, runConfig.holdMs),
      );
      holdTimersRef.current.push(tSettle);
    }

    const tFade = window.setTimeout(() => {
      dismissNow();
    }, runConfig.holdMs);
    holdTimersRef.current.push(tFade);

    return clearHoldTimers;
  }, [artReady, clearHoldTimers, dismissNow, phase, runConfig]);

  useEffect(() => {
    startSequence(false);

    const handleReplay = () => startSequence(true);
    window.addEventListener(SPLASH_REPLAY_EVENT, handleReplay);

    return () => {
      window.removeEventListener(SPLASH_REPLAY_EVENT, handleReplay);
      activeRunRef.current = false;
      clearAllTimers();
    };
  }, [clearAllTimers, startSequence]);

  useEffect(() => {
    if (phase !== "show") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        dismissNow();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissNow, phase]);

  if (phase === "hidden") return null;

  return (
    <div
      className={`otk-splash ${phase === "fade" ? "is-fading" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={dict.meta.splashLabel}
      onClick={dismissNow}
    >
      <div className="otk-splash-backdrop" aria-hidden="true">
        <div className="otk-splash-orb otk-splash-orb--primary" />
      </div>

      <div className="otk-splash-stage">
        <div
          key={runConfig?.id ?? 0}
          className={`otk-splash-emblem ${artReady ? "is-art-ready" : ""} ${settled ? "is-ready" : ""}`}
          dir="ltr"
        >
          <DragonEnsoEmblem className="otk-splash-dragon" onReady={handleArtReady} />
          <div className="otk-splash-core">
            <BrandLogo size="lg" layout="stacked" animated className="otk-splash-brand" />
          </div>
        </div>
      </div>
    </div>
  );
}
