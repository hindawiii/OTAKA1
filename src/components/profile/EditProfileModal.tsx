import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  Check,
  Eye,
  FileText,
  Globe,
  Heart,
  Languages,
  MapPin,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import {
  SOCIAL_STATUS_OPTIONS,
  type ProfileIdentityDetails,
  type SocialStatusId,
} from "../../lib/profile-customization";
import type { PrivacyPreferences, ProfileVisibility } from "../../lib/privacy-settings";
import SmartTagInput from "./SmartTagInput";

const POPULAR_LANGUAGES = [
  "العربية",
  "الإنجليزية C1",
  "اليابانية N5",
  "اليابانية N4",
  "اليابانية N3",
  "اليابانية N2",
  "الكورية",
];

const POPULAR_INTERESTS = [
  "الأنمي",
  "المانجا",
  "الكانجي",
  "الرسم الرقمي",
  "الروايات المرئية",
  "التظليل",
  "الشونين",
  "التحليل والنظريات",
];

const POPULAR_TITLES = [
  "صائد الكانجي",
  "متابع أنمي",
  "قارئ مانجا",
  "رسام رقمي",
  "متعلم يابانية",
  "محلل نظريات",
  "لاعب تحديات",
];

const POPULAR_CLUBS = [
  "نادي اليابانية",
  "مجلس المانجا",
  "استوديو الرسم",
  "ساحة النقاش الكبرى",
  "الرياض",
  "جدة",
  "القاهرة",
];

type EditProfileModalProps = {
  open: boolean;
  displayName: string;
  bio: string;
  identity: ProfileIdentityDetails;
  socialStatus: SocialStatusId;
  privacyPrefs: PrivacyPreferences;
  onClose: () => void;
  onSave: (payload: {
    displayName: string;
    bio: string;
    identity: ProfileIdentityDetails;
    socialStatus: SocialStatusId;
    privacyPatch: Partial<PrivacyPreferences>;
  }) => void;
};

export default function EditProfileModal({
  open,
  displayName,
  bio,
  identity,
  socialStatus,
  privacyPrefs,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [nameDraft, setNameDraft] = useState(displayName);
  const [bioDraft, setBioDraft] = useState(bio);
  const [idDraft, setIdDraft] = useState<ProfileIdentityDetails>(identity);
  const [statusDraft, setStatusDraft] = useState<SocialStatusId>(socialStatus);
  const [presenceVis, setPresenceVis] = useState<ProfileVisibility>(
    privacyPrefs.locationPresenceVisibility,
  );

  useEffect(() => {
    if (!open) return;
    setNameDraft(displayName);
    setBioDraft(bio);
    setIdDraft(identity);
    setStatusDraft(socialStatus);
    setPresenceVis(privacyPrefs.locationPresenceVisibility);
  }, [open, displayName, bio, identity, socialStatus, privacyPrefs]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = () => {
    onSave({
      displayName: nameDraft.trim(),
      bio: bioDraft.trim(),
      identity: {
        title: idDraft.title.trim(),
        languages: idDraft.languages.trim(),
        interests: idDraft.interests.trim(),
        city: idDraft.city.trim(),
      },
      socialStatus: statusDraft,
      privacyPatch: {
        locationPresenceVisibility: presenceVis,
      },
    });
    onClose();
  };

  const VIS_CHOICES: { id: ProfileVisibility; label: string; Icon: typeof Globe }[] = [
    { id: "public", label: "عام", Icon: Globe },
    { id: "friends", label: "الأصدقاء", Icon: Users },
    { id: "hidden", label: "مخفي", Icon: Eye },
  ];

  const modal = (
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ogd-edit-prof-title"
      dir="rtl"
    >
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          <UserRound size={19} />
          <h3 id="ogd-edit-prof-title">تعديل الملف الشخصي والتفاصيل</h3>
        </div>
        <button type="button" className="ogd-fs-close" onClick={onClose} aria-label="إغلاق">
          <X size={19} />
        </button>
      </div>

      <div className="ogd-fs-body ogd-edit-fb-body">
        <section className="ogd-fb-edit-section">
          <h4 className="ogd-fb-sec-title">المقدمة والهوية</h4>

          <label className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <UserRound size={15} /> الاسم الظاهر
            </span>
            <input
              type="text"
              maxLength={36}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="اكتب اسمك..."
            />
          </label>

          <div className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <Award size={15} /> اللقب والتخصص
            </span>
            <SmartTagInput
              value={idDraft.title}
              onChange={(next) => setIdDraft((p) => ({ ...p, title: next }))}
              presets={POPULAR_TITLES}
              placeholder="أضف لقباً أو تخصصاً..."
              maxLength={32}
            />
          </div>

          <label className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <FileText size={15} /> النبذة التعريفية
            </span>
            <textarea
              rows={3}
              maxLength={160}
              value={bioDraft}
              onChange={(e) => setBioDraft(e.target.value)}
              placeholder="عرّف عن اهتماماتك وأهدافك اللغوية..."
            />
          </label>
        </section>

        <section className="ogd-fb-edit-section">
          <h4 className="ogd-fb-sec-title">الحالة الاجتماعية</h4>
          <div className="ogd-fb-status-pills">
            {SOCIAL_STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`ogd-fb-status-chip ${statusDraft === opt.id ? "active" : ""}`}
                onClick={() => setStatusDraft(opt.id)}
              >
                <span className="ogd-status-choice-dot" style={{ background: opt.color }} />
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="ogd-fb-edit-section">
          <h4 className="ogd-fb-sec-title">التفاصيل والاهتمامات</h4>

          <div className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <Languages size={15} /> اللغات والمستوى
            </span>
            <SmartTagInput
              value={idDraft.languages}
              onChange={(next) => setIdDraft((p) => ({ ...p, languages: next }))}
              presets={POPULAR_LANGUAGES}
              placeholder="أضف لغة أو مستوى..."
              maxLength={30}
            />
          </div>

          <div className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <Sparkles size={15} /> الاهتمامات والهوايات
            </span>
            <SmartTagInput
              value={idDraft.interests}
              onChange={(next) => setIdDraft((p) => ({ ...p, interests: next }))}
              presets={POPULAR_INTERESTS}
              placeholder="أضف اهتماماً أو هواية..."
              maxLength={35}
            />
          </div>

          <div className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <MapPin size={15} /> المدينة أو النادي
            </span>
            <SmartTagInput
              value={idDraft.city}
              onChange={(next) => setIdDraft((p) => ({ ...p, city: next }))}
              presets={POPULAR_CLUBS}
              placeholder="أضف مدينتك أو ناديك المفضّل..."
              maxLength={35}
            />
          </div>
        </section>

        <section className="ogd-fb-edit-section">
          <h4 className="ogd-fb-sec-title">إظهار التواجد والموقع</h4>

          <div className="ogd-fb-vis-block">
            <span className="ogd-fb-field-label">
              <Heart size={15} /> من يمكنه معرفة تواجدك وموقعك؟
            </span>
            <div className="ogd-fb-vis-seg">
              {VIS_CHOICES.map(({ id, label, Icon }) => (
                <button
                  key={`loc-${id}`}
                  type="button"
                  className={presenceVis === id ? "active" : ""}
                  onClick={() => setPresenceVis(id)}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="ogd-fs-footer">
        <button type="button" className="ogd-studio-btn-cancel" onClick={onClose}>
          إلغاء
        </button>
        <button type="button" className="ogd-studio-btn-save" onClick={handleSave}>
          <Check size={16} />
          <span>حفظ التغييرات</span>
        </button>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modal, document.body) : null;
}
