import { useEffect } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Gamepad2, MessagesSquare, Tv, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import BrandLogo from "../shared/BrandLogo";

type AboutOtakaSheetProps = {
  open: boolean;
  onClose: () => void;
  onBackToSettings: () => void;
  onOpenPrivacy: () => void;
};

export default function AboutOtakaSheet({
  open,
  onClose,
  onBackToSettings,
  onOpenPrivacy,
}: AboutOtakaSheetProps) {
  const { dict } = useI18n();
  const ab = dict.dashboard.about;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div className="ogd-settings-backdrop" onClick={onClose} />
      <div className="ogd-settings-menu ogd-about-sheet" role="dialog" aria-label={ab.dialogAria}>
        <div className="ogd-settings-head">
          <div className="ogd-sheet-head-title">
            <button
              type="button"
              className="ogd-settings-back"
              onClick={onBackToSettings}
              aria-label={ab.backAria}
            >
              <ArrowRight size={18} className="ogd-rtl-flip" />
            </button>
            <span>{ab.title}</span>
          </div>
          <button className="ogd-settings-close" onClick={onClose} aria-label={dict.common.close}>
            <X size={18} />
          </button>
        </div>

        <div className="ogd-about-hero">
          <BrandLogo size="lg" />
          <p className="ogd-about-lead">{ab.lead}</p>
        </div>

        <div className="ogd-settings-group-label">{ab.pillarsLabel}</div>
        <div className="ogd-about-features">
          <div className="ogd-about-feat">
            <MessagesSquare size={17} />
            <div>
              <strong>{ab.featChatTitle}</strong>
              <small>{ab.featChatDesc}</small>
            </div>
          </div>
          <div className="ogd-about-feat">
            <Tv size={17} />
            <div>
              <strong>{ab.featAnimeTitle}</strong>
              <small>{ab.featAnimeDesc}</small>
            </div>
          </div>
          <div className="ogd-about-feat">
            <Gamepad2 size={17} />
            <div>
              <strong>{ab.featGamesTitle}</strong>
              <small>{ab.featGamesDesc}</small>
            </div>
          </div>
        </div>

        <div className="ogd-settings-group-label">{ab.metaGroupLabel}</div>
        <div className="ogd-about-meta-list">
          <div className="ogd-about-meta-row">
            <span>{ab.currentVersion}</span>
            <strong>v1.0.0</strong>
          </div>
          <div className="ogd-about-meta-row">
            <span>{ab.dataProtection}</span>
            <strong>{ab.dataProtectionVal}</strong>
          </div>
          <div className="ogd-about-meta-row">
            <span>{ab.privacyManage}</span>
            <button type="button" className="ogd-about-link" onClick={onOpenPrivacy}>
              {ab.openPrivacy}
            </button>
          </div>
        </div>

        <button type="button" className="ogd-about-btn" onClick={onClose}>
          {ab.closeBtn}
        </button>
      </div>
    </>,
    document.body,
  );
}
