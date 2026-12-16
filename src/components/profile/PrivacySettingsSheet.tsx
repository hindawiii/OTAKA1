import { useEffect } from "react";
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
import { useI18n } from "@/lib/i18n";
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
  const { dict } = useI18n();
  const pr = dict.dashboard.privacy;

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
      <div className="ogd-settings-menu ogd-privacy-sheet" role="dialog" aria-label={pr.dialogAria}>
        <div className="ogd-settings-head">
          <div className="ogd-sheet-head-title">
            <button
              type="button"
              className="ogd-settings-back"
              onClick={onBackToSettings}
              aria-label={pr.backAria}
            >
              <ArrowRight size={18} className="ogd-rtl-flip" />
            </button>
            <span>{pr.title}</span>
          </div>
          <button className="ogd-settings-close" onClick={onClose} aria-label={dict.common.close}>
            <X size={18} />
          </button>
        </div>

        <div className="ogd-sheet-hero-note">
          <Shield size={18} />
          <p>{pr.heroNote}</p>
        </div>

        <div className="ogd-settings-group-label">{pr.presenceGroup}</div>
        <div className="ogd-priv-cards" role="radiogroup" aria-label={pr.presenceGroup}>
          {(
            [
              {
                id: "public",
                title: pr.presencePublicTitle,
                desc: pr.presencePublicDesc,
                Icon: Globe,
              },
              {
                id: "friends",
                title: pr.presenceFriendsTitle,
                desc: pr.presenceFriendsDesc,
                Icon: Users,
              },
              {
                id: "hidden",
                title: pr.presenceHiddenTitle,
                desc: pr.presenceHiddenDesc,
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

        <div className="ogd-settings-group-label">{pr.photosGroup}</div>
        <div className="ogd-priv-cards" role="radiogroup" aria-label={pr.photosGroup}>
          {(
            [
              {
                id: "public",
                title: pr.photosPublicTitle,
                desc: pr.photosPublicDesc,
                Icon: Globe,
              },
              {
                id: "friends",
                title: pr.photosFriendsTitle,
                desc: pr.photosFriendsDesc,
                Icon: Users,
              },
              {
                id: "hidden",
                title: pr.photosHiddenTitle,
                desc: pr.photosHiddenDesc,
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

        <div className="ogd-settings-group-label">{pr.activityGroup}</div>
        <div className="ogd-settings-list">
          <label className="ogd-settings-item ogd-settings-toggle">
            <Eye size={16} />
            <span>{pr.showOnlineLabel}</span>
            <input
              type="checkbox"
              checked={privacyPrefs.showOnlineStatus}
              onChange={() => onUpdate({ showOnlineStatus: !privacyPrefs.showOnlineStatus })}
            />
            <span className={`ogd-mini-switch ${privacyPrefs.showOnlineStatus ? "on" : ""}`} />
          </label>

          <label className="ogd-settings-item ogd-settings-toggle">
            <CheckCheck size={16} />
            <span>{pr.readReceiptsLabel}</span>
            <input
              type="checkbox"
              checked={privacyPrefs.readReceipts}
              onChange={() => onUpdate({ readReceipts: !privacyPrefs.readReceipts })}
            />
            <span className={`ogd-mini-switch ${privacyPrefs.readReceipts ? "on" : ""}`} />
          </label>
        </div>

        <div className="ogd-settings-group-label">{pr.messagingGroup}</div>
        <div className="ogd-priv-scopes">
          <div className="ogd-priv-scope-row">
            <div className="ogd-priv-scope-label">
              <MessagesSquare size={15} />
              <span>{pr.whoCanMessage}</span>
            </div>
            <div className="ogd-priv-seg">
              {(["everyone", "friends"] as AudienceScope[]).map((scope) => (
                <button
                  key={scope}
                  type="button"
                  className={privacyPrefs.allowMessagesFrom === scope ? "active" : ""}
                  onClick={() => onUpdate({ allowMessagesFrom: scope })}
                >
                  {scope === "everyone" ? pr.everyone : pr.friendsOnly}
                </button>
              ))}
            </div>
          </div>

          <div className="ogd-priv-scope-row">
            <div className="ogd-priv-scope-label">
              <Users size={15} />
              <span>{pr.groupInvites}</span>
            </div>
            <div className="ogd-priv-seg">
              {(["everyone", "friends"] as AudienceScope[]).map((scope) => (
                <button
                  key={scope}
                  type="button"
                  className={privacyPrefs.allowGroupInvitesFrom === scope ? "active" : ""}
                  onClick={() => onUpdate({ allowGroupInvitesFrom: scope })}
                >
                  {scope === "everyone" ? pr.everyone : pr.friendsOnly}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="ogd-priv-foot-note">
          <Lock size={14} />
          <span>{pr.footNote}</span>
        </div>
      </div>
    </>,
    document.body,
  );
}
