import { createPortal } from "react-dom";
import { ArrowRight, Gamepad2, MessagesSquare, Tv, X } from "lucide-react";
import BrandLogo from "../BrandLogo";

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
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div className="ogd-settings-backdrop" onClick={onClose} />
      <div
        className="ogd-settings-menu ogd-about-sheet"
        role="dialog"
        aria-label="حول تطبيق OTAKA"
        dir="rtl"
      >
        <div className="ogd-settings-head">
          <div className="ogd-sheet-head-title">
            <button
              type="button"
              className="ogd-settings-back"
              onClick={onBackToSettings}
              aria-label="العودة إلى الإعدادات"
            >
              <ArrowRight size={18} />
            </button>
            <span>حول OTAKA</span>
          </div>
          <button className="ogd-settings-close" onClick={onClose} aria-label="إغلاق">
            <X size={18} />
          </button>
        </div>

        <div className="ogd-about-hero">
          <BrandLogo size="lg" />
          <p className="ogd-about-lead">
            منصة عربية تجمع غرف تعلم اللغات والرسم، متابعة الأنمي والمانجا، المحادثات، وألعاب التحدي
            في مكان واحد.
          </p>
        </div>

        <div className="ogd-settings-group-label">أبرز ركائز المنصة</div>
        <div className="ogd-about-features">
          <div className="ogd-about-feat">
            <MessagesSquare size={17} />
            <div>
              <strong>محادثات فورية وغرف مجتمع</strong>
              <small>مراسلات فردية وجماعية مع الوسائط والبحث السريع</small>
            </div>
          </div>
          <div className="ogd-about-feat">
            <Tv size={17} />
            <div>
              <strong>مركز الأنمي والمانجا</strong>
              <small>مواعيد الحلقات، قوائم المتابعة، والمقولات المختارة</small>
            </div>
          </div>
          <div className="ogd-about-feat">
            <Gamepad2 size={17} />
            <div>
              <strong>تعلّم وألعاب تفاعلية</strong>
              <small>تحديات الكانا والإنجليزية والعربية واستوديو الرسم</small>
            </div>
          </div>
        </div>

        <div className="ogd-settings-group-label">معلومات الإصدار والبيانات</div>
        <div className="ogd-about-meta-list">
          <div className="ogd-about-meta-row">
            <span>الإصدار الحالي</span>
            <strong>v1.0.0</strong>
          </div>
          <div className="ogd-about-meta-row">
            <span>حماية البيانات</span>
            <strong>تخزين محلي وسحابي آمن</strong>
          </div>
          <div className="ogd-about-meta-row">
            <span>إدارة الخصوصية</span>
            <button type="button" className="ogd-about-link" onClick={onOpenPrivacy}>
              فتح إعدادات الخصوصية
            </button>
          </div>
        </div>

        <button type="button" className="ogd-about-btn" onClick={onClose}>
          إغلاق
        </button>
      </div>
    </>,
    document.body,
  );
}
