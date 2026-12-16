import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Eye, Users, X } from "lucide-react";
import {
  localizeSocialMember,
  type RelationshipRecord,
  type SocialUserProfile,
} from "../../lib/social-graph";
import { interpolate, useI18n } from "../../lib/i18n";
import ProfilePublicView from "./ProfilePublicView";

type FriendProfileSheetProps = {
  profile: SocialUserProfile | null;
  relationship: RelationshipRecord;
  isSelfPreview?: boolean;
  previewFriends?: SocialUserProfile[];
  onOpenPrivacy?: () => void;
  onClose: () => void;
  onAddFriend: (targetId: string) => void;
  onCancelRequest: (targetId: string) => void;
  onUnfriend: (targetId: string, alsoUnfollow: boolean) => void;
  onToggleFollow: (targetId: string) => void;
  onMessage: (profile: SocialUserProfile) => void;
};

export default function FriendProfileSheet({
  profile,
  relationship,
  isSelfPreview = false,
  previewFriends = [],
  onOpenPrivacy,
  onClose,
  onAddFriend,
  onCancelRequest,
  onUnfriend,
  onToggleFollow,
  onMessage,
}: FriendProfileSheetProps) {
  const { locale, dict } = useI18n();
  const pp = dict.dashboard.publicProfile;

  useEffect(() => {
    if (!profile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [profile, onClose]);

  if (!profile) return null;

  const localizedProfile = isSelfPreview ? profile : localizeSocialMember(profile, locale);
  const localizedPreviewFriends = previewFriends.map((f) => localizeSocialMember(f, locale));

  const modal = (
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-label={interpolate(pp.sheetProfileAria, { name: localizedProfile.name })}
    >
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          {isSelfPreview ? <Eye size={19} /> : <Users size={19} />}
          <h3>{isSelfPreview ? pp.previewTitle : localizedProfile.name}</h3>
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
        <ProfilePublicView
          profile={localizedProfile}
          relationship={relationship}
          isSelfPreview={isSelfPreview}
          previewFriends={localizedPreviewFriends}
          onOpenPrivacy={onOpenPrivacy}
          onAddFriend={onAddFriend}
          onCancelRequest={onCancelRequest}
          onUnfriend={onUnfriend}
          onToggleFollow={onToggleFollow}
          onMessage={(target) => {
            onClose();
            onMessage(target);
          }}
          onNavigateClose={onClose}
        />
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modal, document.body) : null;
}
