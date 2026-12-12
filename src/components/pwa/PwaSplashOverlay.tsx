import { useCallback, useEffect, useRef, useState } from "react";
import BrandLogo from "../BrandLogo";

const SPLASH_SHOWN_KEY = "otk:pwa-splash-shown:v1";
const MIN_SHOW_MS = 1950;
const MAX_WAIT_MS = 2400;
const FADE_DURATION_MS = 420;
const REDUCED_SHOW_MS = 450;

export const SPLASH_REPLAY_EVENT = "otk:replay-splash";

export default function PwaSplashOverlay() {
  const [phase, setPhase] = useState<"hidden" | "show" | "fade">("hidden");
  const [progress, setProgress] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const activeRunRef = useRef(false);

  const clearScheduled = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const dismissSplash = useCallback(() => {
    if (!activeRunRef.current) return;
    activeRunRef.current = false;
    clearScheduled();
    setProgress(100);
    setStatusIndex(2);
    setPhase("fade");
    const tHide = window.setTimeout(() => {
      setPhase("hidden");
    }, FADE_DURATION_MS);
    timersRef.current.push(tHide);
  }, [clearScheduled]);

  const startSequence = useCallback(
    (forceReplay = false) => {
      if (typeof window === "undefined") return;
      clearScheduled();

      if (!forceReplay) {
        let shouldForceByQuery = false;
        try {
          const params = new URLSearchParams(window.location.search);
          shouldForceByQuery = params.get("splash") === "1";
          if (!shouldForceByQuery && window.sessionStorage.getItem(SPLASH_SHOWN_KEY) === "1") {
            return;
          }
          window.sessionStorage.setItem(SPLASH_SHOWN_KEY, "1");
        } catch {
          /* ignore storage errors */
        }
      }

      const prefersReducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      activeRunRef.current = true;
      setPhase("show");
      setProgress(prefersReducedMotion ? 100 : 8);
      setStatusIndex(prefersReducedMotion ? 2 : 0);

      if (prefersReducedMotion) {
        const tReduced = window.setTimeout(dismissSplash, REDUCED_SHOW_MS);
        timersRef.current.push(tReduced);
        return;
      }

      const startedAt = performance.now();
      let fontsReady = false;

      const tickProgress = (now: number) => {
        if (!activeRunRef.current) return;
        const elapsed = now - startedAt;
        const rawRatio = Math.min(1, elapsed / MIN_SHOW_MS);
        // Smooth ease-out curve that holds near 92% if fonts are still settling, then snaps to 100%
        const eased = 1 - Math.pow(1 - rawRatio, 2.4);
        const target = fontsReady
          ? Math.round(8 + eased * 92)
          : Math.min(92, Math.round(8 + eased * 84));
        setProgress((prev) => (target > prev ? target : prev));

        if (elapsed >= MIN_SHOW_MS * 0.78) {
          setStatusIndex(2);
        } else if (elapsed >= MIN_SHOW_MS * 0.36) {
          setStatusIndex(1);
        }

        if (elapsed < MAX_WAIT_MS) {
          rafRef.current = window.requestAnimationFrame(tickProgress);
        }
      };

      rafRef.current = window.requestAnimationFrame(tickProgress);

      const finishWhenReady = () => {
        if (!activeRunRef.current) return;
        const elapsed = performance.now() - startedAt;
        const remaining = Math.max(0, MIN_SHOW_MS - elapsed);
        const tFade = window.setTimeout(dismissSplash, remaining);
        timersRef.current.push(tFade);
      };

      const maxTimeout = window.setTimeout(() => {
        fontsReady = true;
        dismissSplash();
      }, MAX_WAIT_MS);
      timersRef.current.push(maxTimeout);

      const fontPromise =
        typeof document !== "undefined" && document.fonts?.ready
          ? document.fonts.ready
          : Promise.resolve();

      void fontPromise.then(() => {
        fontsReady = true;
        finishWhenReady();
      });
    },
    [clearScheduled, dismissSplash],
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

  useEffect(() => {
    if (phase !== "show") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        dismissSplash();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, dismissSplash]);

  if (phase === "hidden") return null;

  const statusLabels = [
    "تهيئة الواجهة والخطوط...",
    "تجهيز الغرف والمجتمع...",
    "مرحباً بك في OTAKA",
  ];

  return (
    <div
      className={`otk-splash ${phase === "fade" ? "is-fading" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="شاشة إطلاق OTAKA"
      onClick={dismissSplash}
    >
      <div className="otk-splash-backdrop" aria-hidden="true">
        <div className="otk-splash-orb otk-splash-orb--primary" />
        <div className="otk-splash-orb otk-splash-orb--secondary" />
        <div className="otk-splash-grid" />
      </div>

      <div className="otk-splash-stage">
        <div className="otk-splash-logo-wrap">
          <BrandLogo size="lg" animated />
        </div>

        <p className="otk-splash-tagline">مجتمع الأنمي، اللغات والألعاب</p>

        <div className="otk-splash-loader" aria-hidden="true">
          <div className="otk-splash-bar-head">
            <span className="otk-splash-status">{statusLabels[statusIndex]}</span>
            <span className="otk-splash-pct">{progress}%</span>
          </div>
          <div className="otk-splash-track">
            <span
              className="otk-splash-fill"
              style={{ transform: `scaleX(${Math.max(0.06, progress / 100)})` }}
            />
            <span className="otk-splash-shimmer" />
          </div>
        </div>
      </div>

      <button
        type="button"
        className="otk-splash-skip"
        onClick={(e) => {
          e.stopPropagation();
          dismissSplash();
        }}
      >
        تخطي
      </button>
    </div>
  );
}
