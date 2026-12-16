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
  getLocalizedSocialStatusLabel,
  SOCIAL_STATUS_OPTIONS,
  type ProfileIdentityDetails,
  type SocialStatusId,
} from "../../lib/profile-customization";
import type { PrivacyPreferences, ProfileVisibility } from "../../lib/privacy-settings";
import { useI18n } from "../../lib/i18n";
import SmartTagInput from "./SmartTagInput";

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
  const { locale, dict } = useI18n();
  const ep = dict.dashboard.editProfile;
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
    { id: "public", label: ep.visPublic, Icon: Globe },
    { id: "friends", label: ep.visFriends, Icon: Users },
    { id: "hidden", label: ep.visHidden, Icon: Eye },
  ];

  const modal = (
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ogd-edit-prof-title"
    >
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          <UserRound size={19} />
          <h3 id="ogd-edit-prof-title">{ep.title}</h3>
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

      <div className="ogd-fs-body ogd-edit-fb-body">
        <section className="ogd-fb-edit-section">
          <h4 className="ogd-fb-sec-title">{ep.identitySection}</h4>

          <label className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <UserRound size={15} /> {ep.displayNameLabel}
            </span>
            <input
              type="text"
              maxLength={36}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder={ep.displayNamePlaceholder}
            />
          </label>

          <div className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <Award size={15} /> {ep.titleLabel}
            </span>
            <SmartTagInput
              value={idDraft.title}
              onChange={(next) => setIdDraft((p) => ({ ...p, title: next }))}
              presets={ep.popularTitles}
              placeholder={ep.titlePlaceholder}
              maxLength={32}
            />
          </div>

          <label className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <FileText size={15} /> {ep.bioLabel}
            </span>
            <textarea
              rows={3}
              maxLength={160}
              value={bioDraft}
              onChange={(e) => setBioDraft(e.target.value)}
              placeholder={ep.bioPlaceholder}
            />
          </label>
        </section>

        <section className="ogd-fb-edit-section">
          <h4 className="ogd-fb-sec-title">{ep.socialStatusSection}</h4>
          <div className="ogd-fb-status-pills">
            {SOCIAL_STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`ogd-fb-status-chip ${statusDraft === opt.id ? "active" : ""}`}
                onClick={() => setStatusDraft(opt.id)}
              >
                <span className="ogd-status-choice-dot" style={{ background: opt.color }} />
                <span>{getLocalizedSocialStatusLabel(opt.id, locale)}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="ogd-fb-edit-section">
          <h4 className="ogd-fb-sec-title">{ep.detailsSection}</h4>

          <div className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <Languages size={15} /> {ep.languagesLabel}
            </span>
            <SmartTagInput
              value={idDraft.languages}
              onChange={(next) => setIdDraft((p) => ({ ...p, languages: next }))}
              presets={ep.popularLanguages}
              placeholder={ep.languagesPlaceholder}
              maxLength={30}
            />
          </div>

          <div className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <Sparkles size={15} /> {ep.interestsLabel}
            </span>
            <SmartTagInput
              value={idDraft.interests}
              onChange={(next) => setIdDraft((p) => ({ ...p, interests: next }))}
              presets={ep.popularInterests}
              placeholder={ep.interestsPlaceholder}
              maxLength={35}
            />
          </div>

          <div className="ogd-fb-field">
            <span className="ogd-fb-field-label">
              <MapPin size={15} /> {ep.cityLabel}
            </span>
            <SmartTagInput
              value={idDraft.city}
              onChange={(next) => setIdDraft((p) => ({ ...p, city: next }))}
              presets={ep.popularClubs}
              placeholder={ep.cityPlaceholder}
              maxLength={35}
            />
          </div>
        </section>

        <section className="ogd-fb-edit-section">
          <h4 className="ogd-fb-sec-title">{ep.presenceSection}</h4>

          <div className="ogd-fb-vis-block">
            <span className="ogd-fb-field-label">
              <Heart size={15} /> {ep.presenceQuestion}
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
          {ep.cancel}
        </button>
        <button type="button" className="ogd-studio-btn-save" onClick={handleSave}>
          <Check size={16} />
          <span>{ep.saveChanges}</span>
        </button>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modal, document.body) : null;
}
