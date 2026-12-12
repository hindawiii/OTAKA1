import { createPortal } from "react-dom";
import { Camera, Check, Copy, Edit3, Settings, Shield, X } from "lucide-react";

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
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-label="خيارات الملف الشخصي"
      dir="rtl"
    >
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          <Settings size={19} />
          <h3>خيارات الملف الشخصي</h3>
        </div>
        <button type="button" className="ogd-fs-close" onClick={onClose} aria-label="إغلاق">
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
              <strong>تعديل الملف والتفاصيل</strong>
              <small>الاسم، اللقب، الحالة الاجتماعية، التفاصيل</small>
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
              <strong>تعديل الغلاف (صورة / مزدوج / تبديل تلقائي)</strong>
              <small>اختيار صور الغلاف وطريقة العرض</small>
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
              <strong>إدارة الصورة الشخصية</strong>
              <small>رفع صورة جديدة أو عرضها أو إزالتها</small>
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
              <strong>الخصوصية وإظهار التواجد والموقع</strong>
              <small>
                التواجد والموقع: {presenceText} · المراسلة:{" "}
                {allowMessagesFrom === "friends" ? "الأصدقاء فقط" : "الجميع"}
              </small>
            </span>
          </button>

          <button type="button" className="ogd-fb-sheet-row" onClick={onCopyProfileLink}>
            <span className="ogd-fb-sheet-ico">
              {copiedToken === "link" ? <Check size={18} /> : <Copy size={18} />}
            </span>
            <span className="ogd-fb-sheet-text">
              <strong>{copiedToken === "link" ? "تم نسخ الرابط" : "نسخ رابط الملف الشخصي"}</strong>
              <small dir="ltr">{profileShareUrl}</small>
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
