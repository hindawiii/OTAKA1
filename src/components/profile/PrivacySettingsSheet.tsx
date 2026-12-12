import { createPortal } from "react-dom";
import {
  ArrowRight,
  Check,
  CheckCheck,
  Eye,
  EyeOff,
  Globe,
  Lock,
  MessagesSquare,
  Shield,
  Users,
  X,
} from "lucide-react";
import type { AudienceScope, PrivacyPreferences } from "@/lib/privacy-settings";

type PrivacySettingsSheetProps = {
  open: boolean;
  privacyPrefs: PrivacyPreferences;
  onUpdate: (patch: Partial<PrivacyPreferences>) => void;
  onClose: () => void;
  onBackToSettings: () => void;
};

export default function PrivacySettingsSheet({
  open,
  privacyPrefs,
  onUpdate,
  onClose,
  onBackToSettings,
}: PrivacySettingsSheetProps) {
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div className="ogd-settings-backdrop" onClick={onClose} />
      <div
        className="ogd-settings-menu ogd-privacy-sheet"
        role="dialog"
        aria-label="إعدادات الخصوصية والظهور"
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
            <span>الخصوصية والظهور</span>
          </div>
          <button className="ogd-settings-close" onClick={onClose} aria-label="إغلاق">
            <X size={18} />
          </button>
        </div>

        <div className="ogd-sheet-hero-note">
          <Shield size={18} />
          <p>تحكم بدقة في ظهور تواجدك وموقعك، وحالة نشاطك، ومن يمكنه مراسلتك أو دعوتك.</p>
        </div>

        <div className="ogd-settings-group-label">إظهار التواجد والموقع</div>
        <div className="ogd-priv-cards" role="radiogroup" aria-label="إظهار التواجد والموقع">
          {(
            [
              {
                id: "public",
                title: "عام للجميع",
                desc: "يمكن لأعضاء الساحة رؤية تواجدك وموقع نشاطك",
                Icon: Globe,
              },
              {
                id: "friends",
                title: "الأصدقاء فقط",
                desc: "تواجدك وموقعك مرئي لأصدقائك المضافين فقط",
                Icon: Users,
              },
              {
                id: "hidden",
                title: "مخفي تماماً",
                desc: "إخفاء حالة التواجد والموقع عن الجميع",
                Icon: EyeOff,
              },
            ] as const
          ).map(({ id, title, desc, Icon }) => {
            const active = privacyPrefs.locationPresenceVisibility === id;
            return (
              <button
                key={`loc-${id}`}
                type="button"
                role="radio"
                aria-checked={active}
                className={`ogd-priv-option ${active ? "active" : ""}`}
                onClick={() => onUpdate({ locationPresenceVisibility: id })}
              >
                <span className="ogd-priv-ico">
                  <Icon size={17} />
                </span>
                <span className="ogd-priv-copy">
                  <strong>{title}</strong>
                  <small>{desc}</small>
                </span>
                {active && <Check size={16} className="ogd-priv-check" />}
              </button>
            );
          })}
        </div>

        <div className="ogd-settings-group-label">معاينة وتحميل الصور والغلاف</div>
        <div className="ogd-priv-cards" role="radiogroup" aria-label="معاينة وتحميل الصور والغلاف">
          {(
            [
              {
                id: "public",
                title: "عام للجميع",
                desc: "يمكن للزوار تكبير وتحميل صورة الملف والغلاف",
                Icon: Globe,
              },
              {
                id: "friends",
                title: "الأصدقاء فقط",
                desc: "تتاح المعاينة والتحميل للأصدقاء المضافين فقط",
                Icon: Users,
              },
              {
                id: "hidden",
                title: "أنا فقط",
                desc: "منع الزوار والأصدقاء من تكبير أو تحميل صورك",
                Icon: Lock,
              },
            ] as const
          ).map(({ id, title, desc, Icon }) => {
            const active = privacyPrefs.profilePhotosVisibility === id;
            return (
              <button
                key={`photos-${id}`}
                type="button"
                role="radio"
                aria-checked={active}
                className={`ogd-priv-option ${active ? "active" : ""}`}
                onClick={() => onUpdate({ profilePhotosVisibility: id })}
              >
                <span className="ogd-priv-ico">
                  <Icon size={17} />
                </span>
                <span className="ogd-priv-copy">
                  <strong>{title}</strong>
                  <small>{desc}</small>
                </span>
                {active && <Check size={16} className="ogd-priv-check" />}
              </button>
            );
          })}
        </div>

        <div className="ogd-settings-group-label">النشاط والقراءة</div>
        <div className="ogd-settings-list">
          <label className="ogd-settings-item ogd-settings-toggle">
            <Eye size={16} />
            <span>إظهار حالة «متصل الآن»</span>
            <input
              type="checkbox"
              checked={privacyPrefs.showOnlineStatus}
              onChange={() => onUpdate({ showOnlineStatus: !privacyPrefs.showOnlineStatus })}
            />
            <span className={`ogd-mini-switch ${privacyPrefs.showOnlineStatus ? "on" : ""}`} />
          </label>

          <label className="ogd-settings-item ogd-settings-toggle">
            <CheckCheck size={16} />
            <span>إيصالات القراءة في المحادثات</span>
            <input
              type="checkbox"
              checked={privacyPrefs.readReceipts}
              onChange={() => onUpdate({ readReceipts: !privacyPrefs.readReceipts })}
            />
            <span className={`ogd-mini-switch ${privacyPrefs.readReceipts ? "on" : ""}`} />
          </label>
        </div>

        <div className="ogd-settings-group-label">نطاق التواصل والدعوات</div>
        <div className="ogd-priv-scopes">
          <div className="ogd-priv-scope-row">
            <div className="ogd-priv-scope-label">
              <MessagesSquare size={15} />
              <span>من يمكنه مراسلتك</span>
            </div>
            <div className="ogd-priv-seg">
              {(["everyone", "friends"] as AudienceScope[]).map((scope) => (
                <button
                  key={scope}
                  type="button"
                  className={privacyPrefs.allowMessagesFrom === scope ? "active" : ""}
                  onClick={() => onUpdate({ allowMessagesFrom: scope })}
                >
                  {scope === "everyone" ? "الجميع" : "الأصدقاء"}
                </button>
              ))}
            </div>
          </div>

          <div className="ogd-priv-scope-row">
            <div className="ogd-priv-scope-label">
              <Users size={15} />
              <span>دعوات المجموعات</span>
            </div>
            <div className="ogd-priv-seg">
              {(["everyone", "friends"] as AudienceScope[]).map((scope) => (
                <button
                  key={scope}
                  type="button"
                  className={privacyPrefs.allowGroupInvitesFrom === scope ? "active" : ""}
                  onClick={() => onUpdate({ allowGroupInvitesFrom: scope })}
                >
                  {scope === "everyone" ? "الجميع" : "الأصدقاء"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="ogd-priv-foot-note">
          <Lock size={14} />
          <span>تُحفظ تفضيلات الخصوصية فوراً وتُطبّق على حسابك عبر الأقسام.</span>
        </div>
      </div>
    </>,
    document.body,
  );
}
