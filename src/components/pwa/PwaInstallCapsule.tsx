import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Monitor, MoreVertical, PlusSquare, Share, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  detectInstallPlatform,
  dismissInstallCapsulePermanently,
  getDeferredInstallPrompt,
  isInstallCapsuleEligible,
  isIosDevice,
  isStandaloneApp,
  snoozeInstallCapsule,
  subscribePwaState,
  triggerNativeInstall,
  type InstallPlatform,
} from "@/lib/pwa";

type PwaInstallCapsuleProps = {
  suppress?: boolean;
  guideOpen?: boolean;
  onGuideClose?: () => void;
};

export default function PwaInstallCapsule({
  suppress = false,
  guideOpen = false,
  onGuideClose,
}: PwaInstallCapsuleProps) {
  const { dict } = useI18n();
  const pwa = dict.dashboard.pwa;
  const [eligible, setEligible] = useState(false);
  const [readyToShow, setReadyToShow] = useState(false);
  const [closing, setClosing] = useState(false);
  const [nearBottom, setNearBottom] = useState(false);
  const [hasNativePrompt, setHasNativePrompt] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosInlineHint, setShowIosInlineHint] = useState(false);
  const [guidePlatform, setGuidePlatform] = useState<InstallPlatform>("android");

  useEffect(() => {
    const sync = () => {
      setEligible(isInstallCapsuleEligible());
      setHasNativePrompt(Boolean(getDeferredInstallPrompt()));
    };
    sync();
    setIsIos(isIosDevice());
    setGuidePlatform(detectInstallPlatform());
    const unsub = subscribePwaState(sync);

    let settled = false;
    let earliestPassed = false;
    const reveal = () => {
      if (settled) return;
      settled = true;
      setReadyToShow(true);
      cleanupEngagement();
    };
    const onEngage = () => {
      if (earliestPassed) reveal();
    };
    const cleanupEngagement = () => {
      window.removeEventListener("scroll", onEngage);
      window.removeEventListener("pointerdown", onEngage);
      window.removeEventListener("keydown", onEngage);
    };
    window.addEventListener("scroll", onEngage, { passive: true });
    window.addEventListener("pointerdown", onEngage, { passive: true });
    window.addEventListener("keydown", onEngage, { passive: true });

    const minTimer = window.setTimeout(() => {
      earliestPassed = true;
    }, 4500);
    const maxTimer = window.setTimeout(reveal, 12000);
    return () => {
      unsub();
      cleanupEngagement();
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkScrollBottom = () => {
      const doc = document.documentElement;
      const viewportH = window.visualViewport?.height ?? window.innerHeight;
      const scrollable = doc.scrollHeight - viewportH;
      if (window.innerWidth < 1024 && scrollable > 220) {
        setNearBottom(window.scrollY >= scrollable - 130);
      } else {
        setNearBottom(false);
      }
    };
    checkScrollBottom();
    window.addEventListener("scroll", checkScrollBottom, { passive: true });
    window.addEventListener("resize", checkScrollBottom, { passive: true });
    window.visualViewport?.addEventListener("resize", checkScrollBottom, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkScrollBottom);
      window.removeEventListener("resize", checkScrollBottom);
      window.visualViewport?.removeEventListener("resize", checkScrollBottom);
    };
  }, []);

  useEffect(() => {
    if (!guideOpen) return;
    setGuidePlatform(detectInstallPlatform());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onGuideClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [guideOpen, onGuideClose]);

  const handleCloseAnimated = (mode: "later" | "exit") => {
    setClosing(true);
    window.setTimeout(() => {
      if (mode === "later") snoozeInstallCapsule();
      else dismissInstallCapsulePermanently();
      setEligible(false);
      setShowIosInlineHint(false);
      setClosing(false);
    }, 220);
  };

  const handleInstallClick = async () => {
    if (getDeferredInstallPrompt()) {
      const outcome = await triggerNativeInstall();
      if (outcome === "accepted") {
        setEligible(false);
        onGuideClose?.();
        return;
      }
      if (outcome === "dismissed") {
        handleCloseAnimated("later");
        return;
      }
    }
    if (isIos) {
      setShowIosInlineHint((prev) => !prev);
      return;
    }
    handleCloseAnimated("later");
  };

  // Auto-capsule appears ONLY when direct 1-tap install is supported or on iOS Safari.
  const canSmartInstall = hasNativePrompt || isIos;
  const showCapsule = eligible && readyToShow && canSmartInstall && !suppress && !isStandaloneApp();

  useEffect(() => {
    if (!showCapsule || guideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleCloseAnimated("later");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showCapsule, guideOpen]);

  if (typeof document === "undefined") return null;

  const renderQuickHint = (platform: InstallPlatform) => {
    if (platform === "ios") {
      return (
        <p className="ogd-pwa-inline-hint">
          {pwa.iosQuickHintPre} <Share size={14} className="ogd-pwa-inline-ico" />{" "}
          {pwa.iosQuickHintMid} <PlusSquare size={14} className="ogd-pwa-inline-ico" />{" "}
          <strong>{pwa.iosQuickHintPost}</strong>
        </p>
      );
    }
    if (platform === "android") {
      return (
        <p className="ogd-pwa-inline-hint">
          <MoreVertical size={14} className="ogd-pwa-inline-ico" /> {pwa.androidQuickHint}
        </p>
      );
    }
    return (
      <p className="ogd-pwa-inline-hint">
        <Monitor size={14} className="ogd-pwa-inline-ico" /> {pwa.desktopQuickHint}
      </p>
    );
  };

  return (
    <>
      {showCapsule &&
        createPortal(
          <aside
            className={`ogd-pwa-capsule ${closing ? "is-leaving" : ""} ${nearBottom ? "is-bottom-tucked" : ""}`}
            role="region"
            aria-label={pwa.installTitle}
          >
            <div className="ogd-pwa-cap-top">
              <div className="ogd-pwa-cap-brand">
                <img
                  src="/pwa-192x192.png"
                  alt=""
                  width={44}
                  height={44}
                  className="ogd-pwa-cap-icon"
                />
                <div className="ogd-pwa-cap-copy">
                  <strong className="ogd-pwa-cap-title">{pwa.installTitle}</strong>
                  <span className="ogd-pwa-cap-sub">{pwa.capsuleSub}</span>
                </div>
              </div>

              <button
                type="button"
                className="ogd-pwa-btn-exit"
                onClick={() => handleCloseAnimated("exit")}
                aria-label={pwa.dismissPermanentAria}
                title={pwa.dismissPermanentTitle}
              >
                <X size={16} />
              </button>
            </div>

            {showIosInlineHint && !hasNativePrompt && renderQuickHint("ios")}

            <div className="ogd-pwa-cap-actions">
              <button
                type="button"
                className="ogd-pwa-btn-install"
                onClick={() => void handleInstallClick()}
                aria-label={hasNativePrompt ? pwa.installNowAria : pwa.installTitle}
              >
                {hasNativePrompt ? <Download size={16} /> : <Share size={16} />}
                <span>{pwa.installNowBtn}</span>
              </button>
              <button
                type="button"
                className="ogd-pwa-btn-later"
                onClick={() => handleCloseAnimated("later")}
              >
                {pwa.laterBtn}
              </button>
            </div>
          </aside>,
          document.body,
        )}

      {guideOpen &&
        createPortal(
          <div className="ogd-pwa-guide-backdrop" onClick={() => onGuideClose?.()}>
            <div
              className="ogd-pwa-guide-card ogd-pwa-guide-card--compact"
              role="dialog"
              aria-modal="true"
              aria-label={pwa.guideDialogAria}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ogd-pwa-guide-head">
                <div className="ogd-pwa-guide-brand">
                  <img
                    src="/pwa-192x192.png"
                    alt=""
                    width={44}
                    height={44}
                    className="ogd-pwa-guide-app-icon"
                  />
                  <div className="ogd-pwa-guide-brand-copy">
                    <h3>{pwa.installTitle}</h3>
                    <p>{pwa.capsuleSub}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="ogd-pwa-guide-close"
                  onClick={() => onGuideClose?.()}
                  aria-label={pwa.closeGuideAria}
                >
                  <X size={18} />
                </button>
              </div>

              {!hasNativePrompt && renderQuickHint(guidePlatform)}

              <div className="ogd-pwa-guide-actions">
                <button
                  type="button"
                  className="ogd-pwa-guide-later"
                  onClick={() => onGuideClose?.()}
                >
                  {dict.common.close}
                </button>
                {hasNativePrompt && (
                  <button
                    type="button"
                    className="ogd-pwa-guide-ok"
                    onClick={() => void handleInstallClick()}
                  >
                    <Download size={15} />
                    <span>{pwa.installNowBtn}</span>
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
