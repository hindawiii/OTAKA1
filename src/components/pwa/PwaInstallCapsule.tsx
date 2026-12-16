import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  BellRing,
  CheckCircle2,
  Download,
  Maximize2,
  Monitor,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
  Zap,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  detectInstallPlatform,
  dismissInstallCapsulePermanently,
  getDeferredInstallPrompt,
  isInstallCapsuleEligible,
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
  const [internalGuideOpen, setInternalGuideOpen] = useState(false);
  const [guidePlatform, setGuidePlatform] = useState<InstallPlatform>(() =>
    typeof window !== "undefined" ? detectInstallPlatform() : "android",
  );

  const PLATFORM_OPTIONS: Array<{ id: InstallPlatform; label: string }> = [
    { id: "android", label: "Android" },
    { id: "ios", label: "iPhone / iPad" },
    { id: "desktop", label: pwa.desktopLabel },
  ];

  const isGuideVisible = guideOpen || internalGuideOpen;

  useEffect(() => {
    const sync = () => {
      setEligible(isInstallCapsuleEligible());
      setHasNativePrompt(Boolean(getDeferredInstallPrompt()));
    };
    sync();
    setGuidePlatform(detectInstallPlatform());
    const unsub = subscribePwaState(sync);
    const timer = window.setTimeout(() => {
      setReadyToShow(true);
    }, 2000);
    return () => {
      unsub();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkScrollBottom = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (window.innerWidth < 1024 && scrollable > 220) {
        setNearBottom(window.scrollY >= scrollable - 130);
      } else {
        setNearBottom(false);
      }
    };
    checkScrollBottom();
    window.addEventListener("scroll", checkScrollBottom, { passive: true });
    window.addEventListener("resize", checkScrollBottom, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkScrollBottom);
      window.removeEventListener("resize", checkScrollBottom);
    };
  }, []);

  useEffect(() => {
    if (!isGuideVisible) return;
    setGuidePlatform(detectInstallPlatform());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInternalGuideOpen(false);
        onGuideClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isGuideVisible, onGuideClose]);

  const handleCloseAnimated = (mode: "later" | "exit") => {
    setClosing(true);
    window.setTimeout(() => {
      if (mode === "later") snoozeInstallCapsule();
      else dismissInstallCapsulePermanently();
      setEligible(false);
      setClosing(false);
    }, 220);
  };

  const handleInstallClick = async () => {
    if (getDeferredInstallPrompt()) {
      const outcome = await triggerNativeInstall();
      if (outcome === "accepted") {
        setEligible(false);
        setInternalGuideOpen(false);
        onGuideClose?.();
        return;
      }
      if (outcome === "dismissed") {
        handleCloseAnimated("later");
        return;
      }
    }
    setInternalGuideOpen(true);
  };

  const closeGuide = () => {
    setInternalGuideOpen(false);
    onGuideClose?.();
  };

  const showCapsule = eligible && readyToShow && !suppress && !isStandaloneApp();

  useEffect(() => {
    if (!showCapsule || isGuideVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseAnimated("later");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showCapsule, isGuideVisible]);

  if (typeof document === "undefined") return null;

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

            <div className="ogd-pwa-cap-actions">
              <button
                type="button"
                className="ogd-pwa-btn-install"
                onClick={() => void handleInstallClick()}
                aria-label={hasNativePrompt ? pwa.installNowAria : pwa.installTitle}
              >
                <Download size={16} />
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

      {isGuideVisible &&
        createPortal(
          <div className="ogd-pwa-guide-backdrop" onClick={closeGuide}>
            <div
              className="ogd-pwa-guide-card"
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
                    <p>{pwa.guideSubtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="ogd-pwa-guide-close"
                  onClick={closeGuide}
                  aria-label={pwa.closeGuideAria}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="ogd-pwa-guide-perks">
                <div className="ogd-pwa-perk-row">
                  <Zap size={15} />
                  <span>{pwa.perkFast}</span>
                </div>
                <div className="ogd-pwa-perk-row">
                  <Maximize2 size={15} />
                  <span>{pwa.perkFullscreen}</span>
                </div>
                <div className="ogd-pwa-perk-row">
                  <BellRing size={15} />
                  <span>{pwa.perkAlerts}</span>
                </div>
              </div>

              {hasNativePrompt ? (
                <div className="ogd-pwa-native-ready">
                  <CheckCircle2 size={18} />
                  <span>{pwa.nativeReady}</span>
                </div>
              ) : (
                <>
                  <div
                    className="ogd-pwa-platform-tabs"
                    role="tablist"
                    aria-label={pwa.platformTabsAria}
                  >
                    {PLATFORM_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={guidePlatform === opt.id}
                        className={guidePlatform === opt.id ? "active" : ""}
                        onClick={() => setGuidePlatform(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {guidePlatform === "ios" && (
                    <ol className="ogd-pwa-guide-steps tabular-nums">
                      <li>
                        <span className="ogd-pwa-step-badge">1</span>
                        <span>
                          {pwa.iosStep1Pre} <Share size={14} className="ogd-pwa-inline-ico" />{" "}
                          {pwa.iosStep1Post}
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">2</span>
                        <span>
                          {pwa.iosStep2Pre} <strong>{pwa.iosStep2Bold}</strong>{" "}
                          <PlusSquare size={14} className="ogd-pwa-inline-ico" />.
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">3</span>
                        <span>
                          {pwa.iosStep3Pre} <strong>{pwa.iosStep3Bold}</strong> {pwa.iosStep3Post}
                        </span>
                      </li>
                    </ol>
                  )}

                  {guidePlatform === "android" && (
                    <ol className="ogd-pwa-guide-steps tabular-nums">
                      <li>
                        <span className="ogd-pwa-step-badge">1</span>
                        <span>
                          {pwa.androidStep1Pre}{" "}
                          <MoreVertical size={14} className="ogd-pwa-inline-ico" />{" "}
                          {pwa.androidStep1Post}
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">2</span>
                        <span>
                          {pwa.androidStep2Pre} <strong>{pwa.androidStep2Bold1}</strong>{" "}
                          {pwa.androidStep2Or} <strong>{pwa.androidStep2Bold2}</strong>.
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">3</span>
                        <span>{pwa.androidStep3}</span>
                      </li>
                    </ol>
                  )}

                  {guidePlatform === "desktop" && (
                    <ol className="ogd-pwa-guide-steps tabular-nums">
                      <li>
                        <span className="ogd-pwa-step-badge">1</span>
                        <span>
                          {pwa.desktopStep1Pre} <Monitor size={14} className="ogd-pwa-inline-ico" />{" "}
                          {pwa.desktopStep1Post}
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">2</span>
                        <span>
                          {pwa.desktopStep2Pre} <strong>{pwa.desktopStep2Bold}</strong>{" "}
                          {pwa.desktopStep2Post}
                        </span>
                      </li>
                    </ol>
                  )}
                </>
              )}

              <div className="ogd-pwa-guide-actions">
                <button type="button" className="ogd-pwa-guide-later" onClick={closeGuide}>
                  {hasNativePrompt ? pwa.laterBtn : dict.common.close}
                </button>
                {hasNativePrompt ? (
                  <button
                    type="button"
                    className="ogd-pwa-guide-ok"
                    onClick={() => void handleInstallClick()}
                  >
                    <Download size={15} />
                    <span>{pwa.installNowBtn}</span>
                  </button>
                ) : (
                  <button type="button" className="ogd-pwa-guide-ok" onClick={closeGuide}>
                    <Smartphone size={15} />
                    <span>{pwa.understoodBtn}</span>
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
