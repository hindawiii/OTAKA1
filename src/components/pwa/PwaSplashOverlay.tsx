import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import BrandLogo from "../shared/BrandLogo";
import DragonEnsoEmblem from "./DragonEnsoEmblem";

const FIRST_OPEN_HOLD_MS = 2320;
const RELOAD_HOLD_MS = 1120;
const REDUCED_MOTION_HOLD_MS = 250;
const SETTLE_MS = 950;
const FADE_DURATION_MS = 380;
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

export default function PwaSplashOverlay() {
  const { dict } = useI18n();
  const [phase, setPhase] = useState<"hidden" | "show" | "fade">("show");
  const [settled, setSettled] = useState(false);
  const timersRef = useRef<number[]>([]);
  const activeRunRef = useRef(true);

  const clearScheduled = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const startSequence = useCallback(
    (forceFullDuration = false) => {
      if (typeof window === "undefined") return;
      clearScheduled();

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

      if (!prefersReducedMotion) {
        const tSettle = window.setTimeout(
          () => {
            if (activeRunRef.current) setSettled(true);
          },
          Math.min(SETTLE_MS, holdMs),
        );
        timersRef.current.push(tSettle);
      }

      const tFade = window.setTimeout(() => {
        if (!activeRunRef.current) return;
        setPhase("fade");
        const tHide = window.setTimeout(() => {
          if (!activeRunRef.current) return;
          activeRunRef.current = false;
          setPhase("hidden");
        }, FADE_DURATION_MS);
        timersRef.current.push(tHide);
      }, holdMs);

      timersRef.current.push(tFade);
    },
    [clearScheduled],
  );

  useEffect(() => {
    startSequence(false);

    const handleReplay = () => startSequence(true);
    window.addEventListener(SPLASH_REPLAY_EVENT, handleReplay);

    return () => {
      window.removeEventListener(SPLASH_REPLAY_EVENT, handleReplay);
      activeRunRef.current = false;
      clearScheduled();
    };
  }, [clearScheduled, startSequence]);

  if (phase === "hidden") return null;

  return (
    <div
      className={`otk-splash ${phase === "fade" ? "is-fading" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={dict.meta.splashLabel}
    >
      <div className="otk-splash-backdrop" aria-hidden="true">
        <div className="otk-splash-orb otk-splash-orb--primary" />
      </div>

      <div className="otk-splash-stage">
        <div className={`otk-splash-emblem ${settled ? "is-ready" : ""}`} dir="ltr">
          <DragonEnsoEmblem className="otk-splash-dragon" />
          <div className="otk-splash-core">
            <BrandLogo size="lg" layout="stacked" animated className="otk-splash-brand" />
          </div>
        </div>
      </div>
    </div>
  );
}
