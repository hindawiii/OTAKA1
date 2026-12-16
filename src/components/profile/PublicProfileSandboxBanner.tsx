import { Link } from "@tanstack/react-router";
import { ExternalLink, Shield, SlidersHorizontal } from "lucide-react";
import { interpolate, useI18n } from "../../lib/i18n";
import type { ProfileVisibility } from "../../lib/privacy-settings";
import type { PreviewPerspective } from "./ProfilePublicView";

export function PublicProfileSandboxBanner({
  handleSlug,
  isStandaloneRoute,
  previewRole,
  canSeePresenceLocation,
  canSeeOnlineDot,
  canMessageVisitor,
  canInspectPhotos,
  photosVisibility,
  presenceScopeLabel,
  onOpenPrivacy,
  onNavigateClose,
  onSwitchRole,
}: {
  handleSlug: string;
  isStandaloneRoute: boolean;
  previewRole: PreviewPerspective;
  canSeePresenceLocation: boolean;
  canSeeOnlineDot: boolean;
  canMessageVisitor: boolean;
  canInspectPhotos: boolean;
  photosVisibility: ProfileVisibility | "owner" | string;
  presenceScopeLabel: string;
  onOpenPrivacy?: () => void;
  onNavigateClose?: () => void;
  onSwitchRole: (role: PreviewPerspective) => void;
}) {
  const { dict } = useI18n();
  const pp = dict.dashboard.publicProfile;

  return (
    <div className="ogd-visitor-banner-note" aria-label={pp.sandboxAria}>
      <div className="ogd-visitor-sandbox-top">
        <div className="ogd-visitor-note-copy">
          <Shield size={16} />
          <span>{isStandaloneRoute ? pp.standaloneBanner : pp.modalBanner}</span>
        </div>

        <div className="ogd-visitor-sandbox-tools">
          {!isStandaloneRoute && (
            <Link
              to="/u/$handle"
              params={{ handle: handleSlug }}
              className="ogd-visitor-manage-btn"
              onClick={() => onNavigateClose?.()}
            >
              <ExternalLink size={14} />
              <span>{pp.openPublicLink}</span>
            </Link>
          )}
          {onOpenPrivacy && (
            <button type="button" className="ogd-visitor-manage-btn" onClick={onOpenPrivacy}>
              <SlidersHorizontal size={14} />
              <span>{pp.privacyBtn}</span>
            </button>
          )}
        </div>
      </div>

      <div className="ogd-visitor-role-switch" role="tablist" aria-label={pp.perspectiveAria}>
        <button
          type="button"
          role="tab"
          aria-selected={previewRole === "public"}
          className={previewRole === "public" ? "active" : ""}
          onClick={() => onSwitchRole("public")}
        >
          {pp.rolePublic}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={previewRole === "friend"}
          className={previewRole === "friend" ? "active" : ""}
          onClick={() => onSwitchRole("friend")}
        >
          {pp.roleFriend}
        </button>
      </div>

      <div className="ogd-visitor-diag-strip">
        <span
          className={`ogd-visitor-diag-item ${canSeePresenceLocation ? "is-open" : "is-locked"}`}
        >
          {pp.diagPresence}{" "}
          <strong>
            {canSeePresenceLocation
              ? pp.diagVisible
              : interpolate(pp.diagHiddenScope, { scope: presenceScopeLabel })}
          </strong>
        </span>
        <span className="ogd-cap-dot" aria-hidden="true">
          ·
        </span>
        <span className={`ogd-visitor-diag-item ${canSeeOnlineDot ? "is-open" : "is-locked"}`}>
          {pp.diagOnline} <strong>{canSeeOnlineDot ? pp.diagVisible : pp.diagHidden}</strong>
        </span>
        <span className="ogd-cap-dot" aria-hidden="true">
          ·
        </span>
        <span className={`ogd-visitor-diag-item ${canMessageVisitor ? "is-open" : "is-locked"}`}>
          {pp.diagMessaging}{" "}
          <strong>{canMessageVisitor ? pp.diagAvailable : pp.diagFriendsOnly}</strong>
        </span>
        <span className="ogd-cap-dot" aria-hidden="true">
          ·
        </span>
        <span className={`ogd-visitor-diag-item ${canInspectPhotos ? "is-open" : "is-locked"}`}>
          {pp.diagPhotos}{" "}
          <strong>
            {canInspectPhotos
              ? pp.diagAvailable
              : photosVisibility === "friends"
                ? pp.diagFriendsOnly
                : pp.diagClosed}
          </strong>
        </span>
      </div>
    </div>
  );
}
