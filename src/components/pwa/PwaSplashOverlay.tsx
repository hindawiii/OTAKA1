import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import BrandLogo from "../shared/BrandLogo";
import DragonEnsoEmblem from "./DragonEnsoEmblem";

const FIRST_OPEN_HOLD_MS = 1050;
const REPLAY_HOLD_MS = 1250;
const REDUCED_MOTION_HOLD_MS = 220;
const SETTLE_MS = 520;
const FADE_DURATION_MS = 260;
const HARD_CEILING_EXTRA_MS = 350;
const SESSION_SEEN_KEY = "otk:splash-seen";

export const SPLASH_REPLAY_EVENT = "otk:replay-splash";

function hasSeenInSession(): boolean {
  try {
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

function isStandalonePwa(): boolean {
  try {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  } catch {
    return false;
  }
}

export default function PwaSplashOverlay() {
  const { dict } = useI18n();
  // Start hidden during SSR so hydration delays can never lock the screen.
  const [phase, setPhase] = useState<"hidden" | "show" | "fade">("hidden");
  const [settled, setSettled] = useState(false);
  const [artReady, setArtReady] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const fadeTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const ceilingTimerRef = useRef<number | null>(null);
  const activeRunRef = useRef(false);

  const handleArtReady = useCallback(() => {
    setArtReady(true);
  }, []);

  const clearAllTimers = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (ceilingTimerRef.current !== null) {
      window.clearTimeout(ceilingTimerRef.current);
      ceilingTimerRef.current = null;
    }
  }, []);

  const dismissNow = useCallback(() => {
    if (!activeRunRef.current) return;
    clearAllTimers();
    activeRunRef.current = false;
    setPhase("fade");
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      setPhase("hidden");
    }, FADE_DURATION_MS);
  }, [clearAllTimers]);

  const startSequence = useCallback(
    (isReplay: boolean) => {
      if (typeof window === "undefined") return;
      clearAllTimers();

      if (!isReplay && hasSeenInSession()) {
        activeRunRef.current = false;
        setPhase("hidden");
        return;
      }

      const prefersReducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      markSplashSeen();

      // Installed PWAs already displayed Android/iOS native splash — keep handoff brisk.
      const standalone = !isReplay && isStandalonePwa();
      const holdMs = prefersReducedMotion
        ? REDUCED_MOTION_HOLD_MS
        : isReplay
          ? REPLAY_HOLD_MS
          : standalone
            ? 820
            : FIRST_OPEN_HOLD_MS;

      activeRunRef.current = true;
      setSettled(prefersReducedMotion);
      if (isReplay) {
        setReplayNonce((n) => n + 1);
      }
      setPhase("show");

      if (!prefersReducedMotion) {
        settleTimerRef.current = window.setTimeout(
          () => {
            settleTimerRef.current = null;
            if (activeRunRef.current) setSettled(true);
          },
          Math.min(SETTLE_MS, holdMs),
        );
      }

      // Unconditional dismissal: never wait on image decode before opening the app.
      hideTimerRef.current = window.setTimeout(() => {
        hideTimerRef.current = null;
        dismissNow();
      }, holdMs);

      ceilingTimerRef.current = window.setTimeout(
        () => {
          ceilingTimerRef.current = null;
          activeRunRef.current = false;
          setPhase("hidden");
        },
        holdMs + FADE_DURATION_MS + HARD_CEILING_EXTRA_MS,
      );
    },
    [clearAllTimers, dismissNow],
  );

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
          key={replayNonce}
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
