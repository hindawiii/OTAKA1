import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Camera, Check, Copy, Edit3, Settings, Shield, X } from "lucide-react";
import { interpolate, useI18n } from "../../lib/i18n";

type ProfileActionsSheetProps = {
  open: boolean;
  presenceText: string;
  allowMessagesFrom: "everyone" | "friends";
  profileShareUrl: string;
  copiedToken: string | null;
  onClose: () => void;
  onEditProfile: () => void;
  onOpenCoverStudio: () => void;
  onOpenAvatarStudio: () => void;
  onOpenPrivacy: () => void;
  onCopyProfileLink: () => void;
};

export default function ProfileActionsSheet({
  open,
  presenceText,
  allowMessagesFrom,
  profileShareUrl,
  copiedToken,
  onClose,
  onEditProfile,
  onOpenCoverStudio,
  onOpenAvatarStudio,
  onOpenPrivacy,
  onCopyProfileLink,
}: ProfileActionsSheetProps) {
  const { dict } = useI18n();
  const pa = dict.dashboard.profileActions;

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
    <div className="ogd-fullscreen-modal" role="dialog" aria-modal="true" aria-label={pa.title}>
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          <Settings size={19} />
          <h3>{pa.title}</h3>
        </div>
        <button
          type="button"
          className="ogd-fs-close"
          onClick={onClose}
          aria-label={dict.common.close}
        >
          <X size={19} />
        </button>
      </div>
      <div className="ogd-fs-body">
        <div className="ogd-fb-sheet-actions">
          <button
            type="button"
            className="ogd-fb-sheet-row"
            onClick={() => {
              onClose();
              onEditProfile();
            }}
          >
            <span className="ogd-fb-sheet-ico">
              <Edit3 size={18} />
            </span>
            <span className="ogd-fb-sheet-text">
              <strong>{pa.editDetailsTitle}</strong>
              <small>{pa.editDetailsDesc}</small>
            </span>
          </button>

          <button
            type="button"
            className="ogd-fb-sheet-row"
            onClick={() => {
              onClose();
              onOpenCoverStudio();
            }}
          >
            <span className="ogd-fb-sheet-ico">
              <Camera size={18} />
            </span>
            <span className="ogd-fb-sheet-text">
              <strong>{pa.coverStudioTitle}</strong>
              <small>{pa.coverStudioDesc}</small>
            </span>
          </button>

          <button
            type="button"
            className="ogd-fb-sheet-row"
            onClick={() => {
              onClose();
              onOpenAvatarStudio();
            }}
          >
            <span className="ogd-fb-sheet-ico">
              <Camera size={18} />
            </span>
            <span className="ogd-fb-sheet-text">
              <strong>{pa.avatarStudioTitle}</strong>
              <small>{pa.avatarStudioDesc}</small>
            </span>
          </button>

          <button
            type="button"
            className="ogd-fb-sheet-row"
            onClick={() => {
              onClose();
              onOpenPrivacy();
            }}
          >
            <span className="ogd-fb-sheet-ico">
              <Shield size={18} />
            </span>
            <span className="ogd-fb-sheet-text">
              <strong>{pa.privacyTitle}</strong>
              <small>
                {interpolate(pa.privacyMeta, {
                  presence: presenceText,
                  messaging: allowMessagesFrom === "friends" ? pa.friendsOnly : pa.everyone,
                })}
              </small>
            </span>
          </button>

          <button type="button" className="ogd-fb-sheet-row" onClick={onCopyProfileLink}>
            <span className="ogd-fb-sheet-ico">
              {copiedToken === "link" ? <Check size={18} /> : <Copy size={18} />}
            </span>
            <span className="ogd-fb-sheet-text">
              <strong>{copiedToken === "link" ? pa.linkCopied : pa.copyProfileLink}</strong>
              <small dir="ltr">{profileShareUrl}</small>
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
