import {
  Check,
  Clock,
  Copy,
  Lock,
  MessageSquare,
  Send,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import { interpolate, useI18n } from "../../lib/i18n";
import { getMediaCropStyle } from "../../lib/profile-customization";
import type { RelationshipRecord, SocialUserProfile } from "../../lib/social-graph";
import MediaLightbox from "../MediaLightbox";
import ProfileIdentityBlock from "./ProfileIdentityBlock";
import { PublicProfileSandboxBanner } from "./PublicProfileSandboxBanner";
import { PublicProfileTabsSection } from "./PublicProfileTabsSection";
import { usePublicProfileViewState } from "./usePublicProfileViewState";

export type PreviewPerspective = "public" | "friend";

export type ProfilePublicViewProps = {
  profile: SocialUserProfile;
  relationship: RelationshipRecord;
  isSelfPreview?: boolean;
  isStandaloneRoute?: boolean;
  previewFriends?: SocialUserProfile[];
  onOpenPrivacy?: () => void;
  onAddFriend: (targetId: string) => void;
  onCancelRequest: (targetId: string) => void;
  onUnfriend: (targetId: string, alsoUnfollow: boolean) => void;
  onToggleFollow: (targetId: string) => void;
  onMessage: (profile: SocialUserProfile) => void;
  onNavigateClose?: () => void;
};

export default function ProfilePublicView({
  profile,
  relationship,
  isSelfPreview = false,
  isStandaloneRoute = false,
  previewFriends = [],
  onOpenPrivacy,
  onAddFriend,
  onCancelRequest,
  onUnfriend,
  onToggleFollow,
  onMessage,
  onNavigateClose,
}: ProfilePublicViewProps) {
  const { locale, dict } = useI18n();
  const pp = dict.dashboard.publicProfile;
  const pr = dict.dashboard.profile;

  const state = usePublicProfileViewState({
    profile,
    relationship,
    isSelfPreview,
    locale,
    dict,
  });

  return (
    <div className="ogd-visitor-body">
      {isSelfPreview && (
        <PublicProfileSandboxBanner
          handleSlug={state.handleSlug}
          isStandaloneRoute={isStandaloneRoute}
          previewRole={state.previewRole}
          canSeePresenceLocation={state.canSeePresenceLocation}
          canSeeOnlineDot={state.canSeeOnlineDot}
          canMessageVisitor={state.canMessageVisitor}
          canInspectPhotos={state.canInspectPhotos}
          photosVisibility={state.photosVisibility}
          presenceScopeLabel={state.presenceScopeLabel}
          onOpenPrivacy={onOpenPrivacy}
          onNavigateClose={onNavigateClose}
          onSwitchRole={state.handleSwitchRole}
        />
      )}

      <div className="ogd-profile-header">
        <div
          className={`ogd-profile-banner ${
            state.isDual ? "is-dual" : state.isAuto ? "is-auto" : "is-single"
          } ${
            state.coverGallery.length > 0
              ? state.canInspectPhotos
                ? "is-inspectable"
                : "is-locked"
              : ""
          }`}
          role={state.coverGallery.length > 0 ? "button" : undefined}
          tabIndex={state.coverGallery.length > 0 ? 0 : undefined}
          aria-label={
            state.coverGallery.length > 0
              ? state.canInspectPhotos
                ? pp.coverInspectAria
                : pp.coverLockedAria
              : undefined
          }
          onClick={() =>
            state.handleInspectCover(
              state.isAuto && state.autoCoverSlide === 1 && state.validCoverSecondary ? 1 : 0,
            )
          }
          onKeyDown={(e) => {
            if (state.coverGallery.length > 0 && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              state.handleInspectCover(
                state.isAuto && state.autoCoverSlide === 1 && state.validCoverSecondary ? 1 : 0,
              );
            }
          }}
        >
          {state.isAuto ? (
            <>
              <div
                className={`ogd-banner-pane ogd-auto-layer ${
                  state.autoCoverSlide === 0 || !state.validCoverSecondary ? "visible" : ""
                }`}
              >
                {state.validCoverPrimary && (
                  <img
                    src={state.validCoverPrimary}
                    alt={interpolate(pr.coverAlt, { name: profile.name })}
                    className="ogd-hero-media-img"
                    style={getMediaCropStyle(profile.coverPrimaryFocal)}
                    loading="eager"
                    decoding="async"
                    onError={() => state.markMediaFailed(state.validCoverPrimary)}
                  />
                )}
              </div>
              <div
                className={`ogd-banner-pane ogd-banner-pane--secondary ogd-auto-layer ${
                  state.autoCoverSlide === 1 && state.validCoverSecondary ? "visible" : ""
                }`}
              >
                {state.validCoverSecondary && (
                  <img
                    src={state.validCoverSecondary}
                    alt={interpolate(pr.coverSecondAlt, { name: profile.name })}
                    className="ogd-hero-media-img"
                    style={getMediaCropStyle(profile.coverSecondaryFocal)}
                    loading="eager"
                    decoding="async"
                    onError={() => state.markMediaFailed(state.validCoverSecondary)}
                  />
                )}
              </div>
            </>
          ) : (
            <>
              <div className="ogd-banner-pane">
                {state.validCoverPrimary && (
                  <img
                    src={state.validCoverPrimary}
                    alt={interpolate(pr.coverAlt, { name: profile.name })}
                    className="ogd-hero-media-img"
                    style={getMediaCropStyle(profile.coverPrimaryFocal)}
                    loading="eager"
                    decoding="async"
                    onError={() => state.markMediaFailed(state.validCoverPrimary)}
                  />
                )}
              </div>
              {state.isDual && (
                <>
                  <span className="ogd-banner-divider" aria-hidden="true" />
                  <div
                    className="ogd-banner-pane ogd-banner-pane--secondary"
                    onClick={(e) => {
                      if (!state.validCoverSecondary) return;
                      e.stopPropagation();
                      state.handleInspectCover(state.validCoverPrimary ? 1 : 0);
                    }}
                  >
                    {state.validCoverSecondary && (
                      <img
                        src={state.validCoverSecondary}
                        alt={interpolate(pr.coverSecondAlt, { name: profile.name })}
                        className="ogd-hero-media-img"
                        style={getMediaCropStyle(profile.coverSecondaryFocal)}
                        loading="eager"
                        decoding="async"
                        onError={() => state.markMediaFailed(state.validCoverSecondary)}
                      />
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <div className="ogd-profile-hero-body">
          <div className="ogd-avatar-ring-wrap">
            <div
              className={`ogd-avatar-large ${
                state.validAvatarUrl
                  ? state.canInspectPhotos
                    ? "is-inspectable"
                    : "is-locked"
                  : ""
              }`}
              role={state.validAvatarUrl ? "button" : undefined}
              tabIndex={state.validAvatarUrl ? 0 : undefined}
              aria-label={
                state.validAvatarUrl
                  ? state.canInspectPhotos
                    ? pp.avatarInspectAria
                    : pp.avatarLockedAria
                  : undefined
              }
              onClick={state.handleInspectAvatar}
              onKeyDown={(e) => {
                if (state.validAvatarUrl && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  state.handleInspectAvatar();
                }
              }}
              style={
                !state.validAvatarUrl ? { background: profile.color, color: "#08121a" } : undefined
              }
            >
              {state.validAvatarUrl ? (
                <img
                  src={state.validAvatarUrl}
                  alt={interpolate(pr.avatarAlt, { name: profile.name })}
                  className="ogd-hero-media-img ogd-hero-avatar-img"
                  style={getMediaCropStyle(profile.avatarFocal)}
                  loading="eager"
                  decoding="async"
                  onError={() => state.markMediaFailed(state.validAvatarUrl)}
                />
              ) : (
                state.initial
              )}
            </div>
          </div>

          <div className="ogd-profile-name">{profile.name}</div>

          <div className="ogd-profile-handle">
            {state.canSeeOnlineDot && (
              <>
                <span
                  className="ogd-status-dot"
                  style={{
                    background: profile.socialStatusColor,
                    boxShadow: `0 0 8px ${profile.socialStatusColor}`,
                  }}
                  aria-hidden="true"
                />
                <span>{profile.socialStatusLabel}</span>
                <span>·</span>
              </>
            )}
            <span dir="ltr">{profile.handle}</span>
            <button
              type="button"
              className="ogd-copy-inline-btn"
              onClick={() => void state.copyText("handle", profile.handle)}
              aria-label={pr.copyHandleAria}
            >
              {state.copiedField === "handle" ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>

          <ProfileIdentityBlock
            title={profile.title}
            bio={profile.bio}
            showMoreLabel={pr.showMoreBio}
            showLessLabel={pr.showLessBio}
          />

          <div className="ogd-social-capsule-bar otk-scroll-rail tabular-nums">
            <button
              type="button"
              className="ogd-social-cap-item"
              onClick={() => state.jumpToNetworkFocus("friends")}
            >
              <strong>{profile.friendsCount}</strong> {pr.friendsCountLabel}
            </button>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              className="ogd-social-cap-item"
              onClick={() => state.jumpToNetworkFocus("followers")}
            >
              <strong>{profile.followersCount + state.followerDelta}</strong>{" "}
              {pr.followersCountLabel}
            </button>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              className="ogd-social-cap-item"
              onClick={() => state.jumpToNetworkFocus("following")}
            >
              <strong>{profile.followingCount}</strong> {pr.followingCountLabel}
            </button>
            <span className="ogd-cap-dot" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              className="ogd-social-cap-item ogd-social-cap-xp"
              aria-label={pr.xpStatsAria}
              onClick={state.jumpToBadgesTab}
            >
              <strong>{profile.xp}</strong> XP
            </button>
          </div>

          {profile.mutualFriends > 0 && (
            <div className="ogd-profile-rank">
              <Users size={14} />
              <span className="tabular-nums">
                {interpolate(pr.mutualFriends, { count: profile.mutualFriends })}
              </span>
            </div>
          )}

          {/* Unified Connected Visitor CTA Capsule directly below stats */}
          <div className="ogd-visitor-cta-capsule">
            {state.activeRelationship.friendship === "none" && (
              <button
                type="button"
                className="ogd-visitor-cap-slot is-primary"
                onClick={() => {
                  if (isSelfPreview) {
                    state.setSandboxFriendship("pending_sent");
                    state.setSandboxFollowing(true);
                    state.setPreviewActionHint(pp.sandboxFriendAdded);
                    return;
                  }
                  onAddFriend(profile.id);
                }}
              >
                <UserPlus size={15} />
                <span>{pp.addFriend}</span>
              </button>
            )}

            {state.activeRelationship.friendship === "pending_sent" && (
              <button
                type="button"
                className="ogd-visitor-cap-slot"
                onClick={() => {
                  if (isSelfPreview) {
                    state.setSandboxFriendship("none");
                    state.setPreviewActionHint(pp.sandboxRequestWithdrawn);
                    return;
                  }
                  onCancelRequest(profile.id);
                }}
              >
                <Clock size={15} />
                <span>{pp.pendingRequest}</span>
              </button>
            )}

            {state.activeRelationship.friendship === "friends" && (
              <button
                type="button"
                className="ogd-visitor-cap-slot is-friends"
                onClick={() => state.setUnfriendConfirm(true)}
              >
                <UserCheck size={15} />
                <span>{pp.friendsBtn}</span>
              </button>
            )}

            <button
              type="button"
              className={`ogd-visitor-cap-slot ${
                state.activeRelationship.following ? "is-following" : ""
              }`}
              onClick={() => {
                if (isSelfPreview) {
                  const next = !state.sandboxFollowing;
                  state.setSandboxFollowing(next);
                  state.setPreviewActionHint(next ? pp.sandboxFollowOn : pp.sandboxFollowOff);
                  return;
                }
                onToggleFollow(profile.id);
              }}
            >
              {state.activeRelationship.following ? <Check size={15} /> : <Users size={15} />}
              <span>{state.activeRelationship.following ? pp.followingBtn : pp.followBtn}</span>
            </button>

            {state.canMessageVisitor ? (
              <button
                type="button"
                className="ogd-visitor-cap-slot"
                onClick={() => {
                  if (isSelfPreview) {
                    state.setSandboxComposerOpen((v) => !v);
                    return;
                  }
                  onMessage(profile);
                }}
              >
                <MessageSquare size={15} />
                <span>{pp.messageBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                className="ogd-visitor-cap-slot is-locked"
                onClick={() => {
                  state.setPreviewActionHint(
                    isSelfPreview
                      ? pp.lockedMsgSelfHint
                      : interpolate(pp.lockedMsgVisitorHint, { name: profile.name }),
                  );
                }}
              >
                <Lock size={14} />
                <span>{pp.lockedMsgBtn}</span>
              </button>
            )}

            <button
              type="button"
              className="ogd-visitor-cap-more"
              onClick={() => void state.copyText("link", state.shareUrl)}
              aria-label={pp.copyLinkAria}
              title={pp.copyLinkAria}
            >
              {state.copiedField === "link" ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>

          {isSelfPreview && state.sandboxComposerOpen && state.canMessageVisitor && (
            <div className="ogd-visitor-test-composer" aria-label={pp.sandboxComposerAria}>
              <div className="ogd-visitor-test-head">
                <strong>{pp.sandboxComposerTitle}</strong>
                <span>{interpolate(pp.sandboxComposerSub, { name: profile.name })}</span>
              </div>
              <div className="ogd-visitor-test-row">
                <input
                  type="text"
                  value={state.sandboxMessageText}
                  onChange={(e) => state.setSandboxMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") state.handleSandboxSendTestMessage();
                  }}
                  placeholder={pp.sandboxComposerPlaceholder}
                  aria-label={pp.sandboxComposerInputAria}
                />
                <button
                  type="button"
                  onClick={state.handleSandboxSendTestMessage}
                  disabled={!state.sandboxMessageText.trim()}
                >
                  <Send size={15} />
                  <span>{pp.send}</span>
                </button>
              </div>
            </div>
          )}

          {isSelfPreview && state.sandboxSentMessage && (
            <div className="ogd-visitor-sent-preview" role="status">
              <Check size={15} />
              <span>{interpolate(pp.sandboxLastSent, { text: state.sandboxSentMessage })}</span>
            </div>
          )}

          {state.previewActionHint && (
            <div className="ogd-visitor-action-toast" role="status">
              {state.previewActionHint}
            </div>
          )}

          {!isSelfPreview &&
            relationship.friendship === "pending_sent" &&
            relationship.following && (
              <p className="ogd-follow-auto-hint">
                {interpolate(pp.autoFollowHint, { name: profile.name })}
              </p>
            )}

          {state.unfriendConfirm && (
            <div
              className="ogd-unfriend-prompt"
              role="alertdialog"
              aria-label={pp.unfriendDialogAria}
            >
              <div className="ogd-unfriend-title">
                <UserMinus size={17} />
                <span>{interpolate(pp.unfriendConfirmTitle, { name: profile.name })}</span>
              </div>
              <p>{pp.unfriendConfirmDesc}</p>
              <div className="ogd-unfriend-choices">
                <button
                  type="button"
                  className="danger"
                  onClick={() => {
                    if (isSelfPreview) {
                      state.setSandboxFriendship("none");
                      state.setSandboxFollowing(false);
                      state.setUnfriendConfirm(false);
                      state.setPreviewActionHint(pp.sandboxUnfriendBoth);
                      return;
                    }
                    onUnfriend(profile.id, true);
                    state.setUnfriendConfirm(false);
                  }}
                >
                  {pp.unfriendAndUnfollow}
                </button>
                <button
                  type="button"
                  className="neutral"
                  onClick={() => {
                    if (isSelfPreview) {
                      state.setSandboxFriendship("none");
                      state.setUnfriendConfirm(false);
                      state.setPreviewActionHint(pp.sandboxUnfriendKeepFollow);
                      return;
                    }
                    onUnfriend(profile.id, false);
                    state.setUnfriendConfirm(false);
                  }}
                >
                  {pp.unfriendOnly}
                </button>
                <button
                  type="button"
                  className="cancel"
                  onClick={() => state.setUnfriendConfirm(false)}
                >
                  {pp.cancelAction}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <PublicProfileTabsSection
        tabsSectionRef={state.tabsSectionRef}
        profile={profile}
        shareUrl={state.shareUrl}
        copiedField={state.copiedField}
        subTab={state.subTab}
        networkFocus={state.networkFocus}
        followerDelta={state.followerDelta}
        canSeePresenceLocation={state.canSeePresenceLocation}
        isSelfPreview={isSelfPreview}
        presenceScopeLabel={state.presenceScopeLabel}
        previewFriends={previewFriends}
        progressPct={state.visitorProgress.progressPct}
        onSetSubTab={state.setSubTab}
        onSetNetworkFocus={state.setNetworkFocus}
        onOpenPrivacy={onOpenPrivacy}
        onCopyLink={() => void state.copyText("link", state.shareUrl)}
        onNavigateClose={onNavigateClose}
      />

      {state.photoLockNotice && (
        <div className="ogd-visitor-inline-note" role="status" aria-live="polite">
          <Lock size={14} />
          <span>{state.photoLockNotice}</span>
        </div>
      )}

      {state.photoLightbox && (
        <MediaLightbox
          src={state.photoLightbox.items[0]?.src ?? null}
          items={state.photoLightbox.items}
          initialIndex={state.photoLightbox.initialIndex}
          allowDownload={state.canInspectPhotos}
          onClose={() => state.setPhotoLightbox(null)}
        />
      )}
    </div>
  );
}
