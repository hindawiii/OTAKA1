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

const PLATFORM_OPTIONS: Array<{ id: InstallPlatform; label: string }> = [
  { id: "android", label: "Android" },
  { id: "ios", label: "iPhone / iPad" },
  { id: "desktop", label: "سطح المكتب" },
];

export default function PwaInstallCapsule({
  suppress = false,
  guideOpen = false,
  onGuideClose,
}: PwaInstallCapsuleProps) {
  const [eligible, setEligible] = useState(false);
  const [readyToShow, setReadyToShow] = useState(false);
  const [closing, setClosing] = useState(false);
  const [hasNativePrompt, setHasNativePrompt] = useState(false);
  const [internalGuideOpen, setInternalGuideOpen] = useState(false);
  const [guidePlatform, setGuidePlatform] = useState<InstallPlatform>(() =>
    typeof window !== "undefined" ? detectInstallPlatform() : "android",
  );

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

  if (typeof document === "undefined") return null;

  const showCapsule = eligible && readyToShow && !suppress && !isStandaloneApp();

  return (
    <>
      {showCapsule &&
        createPortal(
          <aside
            className={`ogd-pwa-capsule ${closing ? "is-leaving" : ""}`}
            role="region"
            aria-label="تثبيت تطبيق OTAKA"
            dir="rtl"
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
                  <strong className="ogd-pwa-cap-title">تثبيت تطبيق OTAKA</strong>
                  <span className="ogd-pwa-cap-sub">
                    تشغيل فوري من الشاشة الرئيسية وتنبيهات الحلقات والرسائل مباشرة
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="ogd-pwa-btn-exit"
                onClick={() => handleCloseAnimated("exit")}
                aria-label="إغلاق وعدم الإظهار"
                title="عدم الإظهار"
              >
                <X size={16} />
              </button>
            </div>

            <div className="ogd-pwa-cap-actions">
              <button
                type="button"
                className="ogd-pwa-btn-install"
                onClick={() => void handleInstallClick()}
                aria-label={hasNativePrompt ? "تثبيت التطبيق الآن" : "تثبيت تطبيق OTAKA"}
              >
                <Download size={16} />
                <span>تثبيت التطبيق الآن</span>
              </button>
              <button
                type="button"
                className="ogd-pwa-btn-later"
                onClick={() => handleCloseAnimated("later")}
              >
                لاحقاً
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
              aria-label="تثبيت تطبيق OTAKA على جهازك"
              dir="rtl"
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
                    <h3>تثبيت تطبيق OTAKA</h3>
                    <p>تجربة تطبيق أصلية من الشاشة الرئيسية</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="ogd-pwa-guide-close"
                  onClick={closeGuide}
                  aria-label="إغلاق دليل التثبيت"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="ogd-pwa-guide-perks">
                <div className="ogd-pwa-perk-row">
                  <Zap size={15} />
                  <span>فتح فوري وتنقّل أسرع دون انتظار المتصفح</span>
                </div>
                <div className="ogd-pwa-perk-row">
                  <Maximize2 size={15} />
                  <span>واجهة ملء الشاشة دون أشرطة المتصفح الجانبية</span>
                </div>
                <div className="ogd-pwa-perk-row">
                  <BellRing size={15} />
                  <span>تنبيهات المحادثات وتحديثات الحلقات الجديدة</span>
                </div>
              </div>

              {hasNativePrompt ? (
                <div className="ogd-pwa-native-ready">
                  <CheckCircle2 size={18} />
                  <span>متصفحك جاهز للتثبيت المباشر بنقرة واحدة.</span>
                </div>
              ) : (
                <>
                  <div
                    className="ogd-pwa-platform-tabs"
                    role="tablist"
                    aria-label="اختر نظام جهازك"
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
                          افتح الموقع في متصفح <strong>Safari</strong> ثم اضغط أيقونة المشاركة{" "}
                          <Share size={14} className="ogd-pwa-inline-ico" /> أسفل الشاشة.
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">2</span>
                        <span>
                          مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية</strong>{" "}
                          <PlusSquare size={14} className="ogd-pwa-inline-ico" />.
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">3</span>
                        <span>
                          اضغط <strong>إضافة</strong> لتظهر أيقونة OTAKA كتطبيق مستقل.
                        </span>
                      </li>
                    </ol>
                  )}

                  {guidePlatform === "android" && (
                    <ol className="ogd-pwa-guide-steps tabular-nums">
                      <li>
                        <span className="ogd-pwa-step-badge">1</span>
                        <span>
                          افتح قائمة متصفح <strong>Chrome</strong> من أيقونة{" "}
                          <MoreVertical size={14} className="ogd-pwa-inline-ico" /> في الأعلى.
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">2</span>
                        <span>
                          اختر <strong>تثبيت التطبيق</strong> أو{" "}
                          <strong>الإضافة إلى الشاشة الرئيسية</strong>.
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">3</span>
                        <span>أكّد التثبيت ليبدأ التطبيق من شاشة هاتفك مباشرة.</span>
                      </li>
                    </ol>
                  )}

                  {guidePlatform === "desktop" && (
                    <ol className="ogd-pwa-guide-steps tabular-nums">
                      <li>
                        <span className="ogd-pwa-step-badge">1</span>
                        <span>
                          ابحث عن أيقونة التثبيت{" "}
                          <Monitor size={14} className="ogd-pwa-inline-ico" /> في شريط العنوان
                          بمتصفح Chrome أو Edge.
                        </span>
                      </li>
                      <li>
                        <span className="ogd-pwa-step-badge">2</span>
                        <span>
                          أو افتح قائمة المتصفح واختر <strong>تثبيت OTAKA</strong> لتشغيله في نافذة
                          مستقلة.
                        </span>
                      </li>
                    </ol>
                  )}
                </>
              )}

              <div className="ogd-pwa-guide-actions">
                <button type="button" className="ogd-pwa-guide-later" onClick={closeGuide}>
                  {hasNativePrompt ? "لاحقاً" : "إغلاق"}
                </button>
                {hasNativePrompt ? (
                  <button
                    type="button"
                    className="ogd-pwa-guide-ok"
                    onClick={() => void handleInstallClick()}
                  >
                    <Download size={15} />
                    <span>تثبيت الآن</span>
                  </button>
                ) : (
                  <button type="button" className="ogd-pwa-guide-ok" onClick={closeGuide}>
                    <Smartphone size={15} />
                    <span>فهمت الخطوات</span>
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
