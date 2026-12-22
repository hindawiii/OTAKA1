import { Suspense, lazy, type RefObject } from "react";
import type { ChatMeta, ForwardTarget } from "../chat/ChatConversation";
import type { ChatFlagsMap } from "../chat/chat-seeds";
import type { LightboxMediaItem } from "../shared/MediaLightbox";
import type { DirFilter } from "../profile/FriendsDirectorySheet";
import { updateParticipantFlags } from "@/hooks/useChatData";
import type { PrivacyPreferences } from "@/lib/privacy-settings";
import type {
  ProfileIdentityDetails,
  ProfileMediaConfig,
  SocialStatusId,
} from "@/lib/profile-customization";
import type { SmartNotification } from "@/lib/smart-notifications";
import { getRelationship, type SocialGraphState, type SocialUserProfile } from "@/lib/social-graph";
import { useI18n } from "@/lib/i18n";
import type { ThemeMode } from "@/lib/theme";
import { DashboardSmartToast } from "./DashboardSmartToast";

const AboutOtakaSheet = lazy(() => import("../profile/AboutOtakaSheet"));
const FriendsDirectorySheet = lazy(() => import("../profile/FriendsDirectorySheet"));
const NotificationsHubSheet = lazy(() => import("../profile/NotificationsHubSheet"));
const PrivacySettingsSheet = lazy(() => import("../profile/PrivacySettingsSheet"));
const ProfileActionsSheet = lazy(() => import("../profile/ProfileActionsSheet"));
const SettingsMenuSheet = lazy(() => import("../profile/SettingsMenuSheet"));
const PwaInstallCapsule = lazy(() => import("../pwa/PwaInstallCapsule"));
const MediaLightbox = lazy(() => import("../shared/MediaLightbox"));
const ChatConversation = lazy(() => import("../chat/ChatConversation"));
const StartChatModal = lazy(() => import("../chat/StartChatModal"));
const EditProfileModal = lazy(() => import("../profile/EditProfileModal"));
const FriendProfileSheet = lazy(() => import("../profile/FriendProfileSheet"));
const ProfileMediaModal = lazy(() => import("../profile/ProfileMediaModal"));

export type DashboardOverlaysProps = {
  userId: string | null;
  theme: ThemeMode;
  onSetTheme: (t: ThemeMode) => void;
  hasModalOpen: boolean;
  // Toast & Notifications
  activeToast: SmartNotification | null;
  toastExiting: boolean;
  toastPaused: boolean;
  toastReplyOpen: boolean;
  toastReplySent: boolean;
  toastReplyText: string;
  toastReplySending: boolean;
  toastDragY: number;
  toastTouchStartYRef: RefObject<number | null>;
  toastReplyInputRef: RefObject<HTMLInputElement | null>;
  onSetToastPaused: (v: boolean) => void;
  onSetToastDragY: (v: number) => void;
  onSetToastReplyOpen: (updater: (v: boolean) => boolean) => void;
  onSetToastReplyText: (v: string) => void;
  onDismissActiveToast: () => void;
  onExecuteNotifAction: (n: SmartNotification) => void;
  onSubmitQuickReply: () => void;
  notifOpen: boolean;
  notifications: SmartNotification[];
  unreadNotifs: number;
  onCloseNotif: () => void;
  onMarkAllRead: () => void;
  onDismissNotif: (id: string) => void;
  // Settings / Privacy / About
  settingsOpen: boolean;
  onSetSettingsOpen: (v: boolean) => void;
  aboutOpen: boolean;
  onSetAboutOpen: (v: boolean) => void;
  privacyOpen: boolean;
  onSetPrivacyOpen: (v: boolean) => void;
  privacyPrefs: PrivacyPreferences;
  onUpdatePrivacyPrefs: (patch: Partial<PrivacyPreferences>) => void;
  smartToastsEnabled: boolean;
  soundEnabled: boolean;
  mobilePushEnabled: boolean;
  mobilePushHint: string | null;
  presenceText: string;
  onTogglePref: (pref: "toasts" | "sound" | "stars") => void;
  onToggleMobilePush: () => void;
  onInstallApp: () => void;
  onSignOut: () => void;
  onGoToAuth: () => void;
  onOpenProfileSection: () => void;
  // Profile Media / Edit / Social Modals
  lightbox: { items: LightboxMediaItem[]; initialIndex: number } | null;
  onSetLightbox: (v: { items: LightboxMediaItem[]; initialIndex: number } | null) => void;
  studioModal: { open: boolean; mode: "avatar" | "cover" };
  onSetStudioModal: (
    v:
      | { open: boolean; mode: "avatar" | "cover" }
      | ((cur: { open: boolean; mode: "avatar" | "cover" }) => {
          open: boolean;
          mode: "avatar" | "cover";
        }),
  ) => void;
  profileMedia: ProfileMediaConfig;
  avatarUrl: string | null;
  avatarInitial: string;
  avatarLabel: string;
  displayName: string;
  customDisplayName: string;
  accountHandle: string;
  profileShareUrl: string;
  copiedToken: "handle" | "link" | "title" | null;
  resolvedBio: string;
  identity: ProfileIdentityDetails;
  socialStatus: SocialStatusId;
  onSaveProfileMedia: (next: ProfileMediaConfig) => void;
  editProfileOpen: boolean;
  onSetEditProfileOpen: (v: boolean) => void;
  onSaveFullProfile: (payload: {
    displayName: string;
    bio: string;
    identity: ProfileIdentityDetails;
    socialStatus: SocialStatusId;
    privacyPatch: Partial<PrivacyPreferences>;
  }) => void;
  profileActionsOpen: boolean;
  onSetProfileActionsOpen: (v: boolean) => void;
  onCopyProfileLink: () => void;
  friendsDirectoryOpen: boolean;
  friendsDirFilter: DirFilter;
  onSetFriendsDirectoryOpen: (v: boolean) => void;
  communityMembers: SocialUserProfile[];
  socialGraph: SocialGraphState;
  selfPreviewOpen: boolean;
  onSetSelfPreviewOpen: (v: boolean) => void;
  activeFriendProfile: SocialUserProfile | null;
  onSetActiveFriendProfile: (member: SocialUserProfile | null) => void;
  selfPreviewProfile: SocialUserProfile;
  onAddFriend: (id: string) => void;
  onCancelFriendRequest: (id: string) => void;
  onUnfriend: (id: string, alsoUnfollow: boolean) => void;
  onToggleFollow: (id: string) => void;
  onMessageSocialUser: (member: SocialUserProfile) => void;
  // Chat Modals
  openChat: (ChatMeta & { conversationId?: string }) | null;
  onSetOpenChat: (chat: (ChatMeta & { conversationId?: string }) | null) => void;
  chatFlags: ChatFlagsMap;
  forwardTargets: ForwardTarget[];
  onUpdateFlag: (id: string, patch: ChatFlagsMap[string]) => void;
  startChatOpen: boolean;
  onSetStartChatOpen: (v: boolean) => void;
  // PWA
  pwaGuideOpen: boolean;
  onClosePwaGuide: () => void;
};

export function DashboardOverlays(props: DashboardOverlaysProps) {
  const {
    userId,
    theme,
    onSetTheme,
    hasModalOpen,
    activeToast,
    toastExiting,
    toastPaused,
    toastReplyOpen,
    toastReplySent,
    toastReplyText,
    toastReplySending,
    toastDragY,
    toastTouchStartYRef,
    toastReplyInputRef,
    onSetToastPaused,
    onSetToastDragY,
    onSetToastReplyOpen,
    onSetToastReplyText,
    onDismissActiveToast,
    onExecuteNotifAction,
    onSubmitQuickReply,
    notifOpen,
    notifications,
    unreadNotifs,
    onCloseNotif,
    onMarkAllRead,
    onDismissNotif,
    settingsOpen,
    onSetSettingsOpen,
    aboutOpen,
    onSetAboutOpen,
    privacyOpen,
    onSetPrivacyOpen,
    privacyPrefs,
    onUpdatePrivacyPrefs,
    smartToastsEnabled,
    soundEnabled,
    mobilePushEnabled,
    mobilePushHint,
    presenceText,
    onTogglePref,
    onToggleMobilePush,
    onInstallApp,
    onSignOut,
    onGoToAuth,
    onOpenProfileSection,
    lightbox,
    onSetLightbox,
    studioModal,
    onSetStudioModal,
    profileMedia,
    avatarUrl,
    avatarInitial,
    avatarLabel,
    displayName,
    customDisplayName,
    accountHandle,
    profileShareUrl,
    copiedToken,
    resolvedBio,
    identity,
    socialStatus,
    onSaveProfileMedia,
    editProfileOpen,
    onSetEditProfileOpen,
    onSaveFullProfile,
    profileActionsOpen,
    onSetProfileActionsOpen,
    onCopyProfileLink,
    friendsDirectoryOpen,
    friendsDirFilter,
    onSetFriendsDirectoryOpen,
    communityMembers,
    socialGraph,
    selfPreviewOpen,
    onSetSelfPreviewOpen,
    activeFriendProfile,
    onSetActiveFriendProfile,
    selfPreviewProfile,
    onAddFriend,
    onCancelFriendRequest,
    onUnfriend,
    onToggleFollow,
    onMessageSocialUser,
    openChat,
    onSetOpenChat,
    chatFlags,
    forwardTargets,
    onUpdateFlag,
    startChatOpen,
    onSetStartChatOpen,
    pwaGuideOpen,
    onClosePwaGuide,
  } = props;
  const { dict } = useI18n();

  return (
    <>
      {activeToast && !hasModalOpen && (
        <DashboardSmartToast
          activeToast={activeToast}
          toastExiting={toastExiting}
          toastPaused={toastPaused}
          toastReplyOpen={toastReplyOpen}
          toastReplySent={toastReplySent}
          toastReplyText={toastReplyText}
          toastReplySending={toastReplySending}
          toastDragY={toastDragY}
          toastTouchStartYRef={toastTouchStartYRef}
          toastReplyInputRef={toastReplyInputRef}
          onSetToastPaused={onSetToastPaused}
          onSetToastDragY={onSetToastDragY}
          onSetToastReplyOpen={onSetToastReplyOpen}
          onSetToastReplyText={onSetToastReplyText}
          onDismiss={onDismissActiveToast}
          onExecuteAction={onExecuteNotifAction}
          onSubmitQuickReply={onSubmitQuickReply}
        />
      )}

      <Suspense fallback={null}>
        {notifOpen && (
          <NotificationsHubSheet
            open={notifOpen}
            notifications={notifications}
            unreadCount={unreadNotifs}
            onClose={onCloseNotif}
            onMarkAllRead={onMarkAllRead}
            onExecuteAction={onExecuteNotifAction}
            onDismiss={onDismissNotif}
          />
        )}

        {settingsOpen && (
          <SettingsMenuSheet
            open={settingsOpen}
            theme={theme}
            onSetTheme={onSetTheme}
            avatarUrl={avatarUrl}
            avatarInitial={avatarInitial}
            displayName={displayName}
            accountHandle={accountHandle}
            smartToastsEnabled={smartToastsEnabled}
            soundEnabled={soundEnabled}
            mobilePushEnabled={mobilePushEnabled}
            mobilePushHint={mobilePushHint}
            presenceText={presenceText}
            isAuthenticated={Boolean(userId)}
            onClose={() => onSetSettingsOpen(false)}
            onOpenProfile={onOpenProfileSection}
            onTogglePref={onTogglePref}
            onToggleMobilePush={onToggleMobilePush}
            onOpenPrivacy={() => onSetPrivacyOpen(true)}
            onInstallApp={onInstallApp}
            onOpenAbout={() => onSetAboutOpen(true)}
            onSignOut={onSignOut}
            onGoToAuth={onGoToAuth}
          />
        )}

        {privacyOpen && (
          <PrivacySettingsSheet
            open={privacyOpen}
            privacyPrefs={privacyPrefs}
            onUpdate={onUpdatePrivacyPrefs}
            onClose={() => onSetPrivacyOpen(false)}
            onBackToSettings={() => {
              onSetPrivacyOpen(false);
              onSetSettingsOpen(true);
            }}
          />
        )}

        {aboutOpen && (
          <AboutOtakaSheet
            open={aboutOpen}
            onClose={() => onSetAboutOpen(false)}
            onBackToSettings={() => {
              onSetAboutOpen(false);
              onSetSettingsOpen(true);
            }}
            onOpenPrivacy={() => {
              onSetAboutOpen(false);
              onSetPrivacyOpen(true);
            }}
          />
        )}
        {lightbox && (
          <MediaLightbox
            src={lightbox.items[0]?.src ?? null}
            items={lightbox.items}
            initialIndex={lightbox.initialIndex}
            onClose={() => onSetLightbox(null)}
          />
        )}

        {studioModal.open && (
          <ProfileMediaModal
            open={studioModal.open}
            mode={studioModal.mode}
            media={profileMedia}
            userInitial={avatarInitial}
            userColor="linear-gradient(135deg, #4ecdc4, #259e94)"
            userName={displayName}
            suppressEscape={Boolean(lightbox)}
            onClose={() => onSetStudioModal((cur) => ({ ...cur, open: false }))}
            onSave={onSaveProfileMedia}
            onInspectImage={(src, label) => {
              onSetLightbox({
                items: [
                  {
                    src,
                    alt: displayName,
                    label:
                      label ??
                      (studioModal.mode === "avatar"
                        ? avatarLabel
                        : dict.dashboard.profile.coverSingleLabel),
                  },
                ],
                initialIndex: 0,
              });
            }}
          />
        )}

        {editProfileOpen && (
          <EditProfileModal
            open={editProfileOpen}
            displayName={customDisplayName || displayName}
            bio={resolvedBio}
            identity={identity}
            socialStatus={socialStatus}
            privacyPrefs={privacyPrefs}
            onClose={() => onSetEditProfileOpen(false)}
            onSave={onSaveFullProfile}
          />
        )}

        {(selfPreviewOpen || activeFriendProfile) && (
          <FriendProfileSheet
            profile={selfPreviewOpen ? selfPreviewProfile : activeFriendProfile}
            relationship={
              selfPreviewOpen || !activeFriendProfile
                ? { friendship: "none", following: false }
                : getRelationship(socialGraph, activeFriendProfile.id)
            }
            isSelfPreview={selfPreviewOpen}
            previewFriends={
              selfPreviewOpen
                ? communityMembers.filter(
                    (m) => getRelationship(socialGraph, m.id).friendship === "friends",
                  )
                : []
            }
            onOpenPrivacy={() => {
              onSetSelfPreviewOpen(false);
              onSetPrivacyOpen(true);
            }}
            onClose={() => {
              onSetSelfPreviewOpen(false);
              onSetActiveFriendProfile(null);
            }}
            onAddFriend={onAddFriend}
            onCancelRequest={onCancelFriendRequest}
            onUnfriend={onUnfriend}
            onToggleFollow={onToggleFollow}
            onMessage={onMessageSocialUser}
          />
        )}
        {profileActionsOpen && (
          <ProfileActionsSheet
            open={profileActionsOpen}
            presenceText={presenceText}
            allowMessagesFrom={privacyPrefs.allowMessagesFrom}
            profileShareUrl={profileShareUrl}
            copiedToken={copiedToken}
            onClose={() => onSetProfileActionsOpen(false)}
            onEditProfile={() => onSetEditProfileOpen(true)}
            onOpenCoverStudio={() => onSetStudioModal({ open: true, mode: "cover" })}
            onOpenAvatarStudio={() => onSetStudioModal({ open: true, mode: "avatar" })}
            onOpenPrivacy={() => onSetPrivacyOpen(true)}
            onCopyProfileLink={onCopyProfileLink}
          />
        )}

        {friendsDirectoryOpen && (
          <FriendsDirectorySheet
            open={friendsDirectoryOpen}
            initialFilter={friendsDirFilter}
            members={communityMembers}
            socialGraph={socialGraph}
            onClose={() => onSetFriendsDirectoryOpen(false)}
            onSelectMember={onSetActiveFriendProfile}
            onAddFriend={onAddFriend}
            onCancelRequest={onCancelFriendRequest}
            onToggleFollow={onToggleFollow}
            onMessageMember={onMessageSocialUser}
          />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {openChat && (
          <ChatConversation
            chat={openChat}
            userId={userId}
            isPinned={chatFlags[openChat.id]?.pinned ?? !!openChat.isPinned}
            forwardTargets={forwardTargets}
            onClose={() => onSetOpenChat(null)}
            onTogglePin={() => {
              const nextPinned = !(chatFlags[openChat.id]?.pinned ?? !!openChat.isPinned);
              onUpdateFlag(openChat.id, { pinned: nextPinned });
              onSetOpenChat({ ...openChat, isPinned: nextPinned });
              if (openChat.conversationId && userId) {
                updateParticipantFlags(openChat.conversationId, userId, {
                  is_pinned: nextPinned,
                }).catch(() => {
                  /* ignore sync error */
                });
              }
            }}
            onToggleMute={() => {
              const nextMuted = !(chatFlags[openChat.id]?.muted ?? !!openChat.muted);
              onUpdateFlag(openChat.id, { muted: nextMuted });
              onSetOpenChat({ ...openChat, muted: nextMuted });
              if (openChat.conversationId && userId) {
                updateParticipantFlags(openChat.conversationId, userId, {
                  is_muted: nextMuted,
                }).catch(() => {
                  /* ignore sync error */
                });
              }
            }}
            onBlock={() => {
              onUpdateFlag(openChat.id, { blocked: true, archived: true });
              if (openChat.conversationId && userId) {
                updateParticipantFlags(openChat.conversationId, userId, {
                  is_archived: true,
                }).catch(() => {
                  /* ignore sync error */
                });
              }
              onSetOpenChat(null);
            }}
          />
        )}

        {startChatOpen && (
          <StartChatModal
            myId={userId}
            onClose={() => onSetStartChatOpen(false)}
            onStarted={(started) => {
              onSetStartChatOpen(false);
              onSetOpenChat(started);
            }}
            onOpenExisting={(c) => {
              onSetOpenChat({
                id: c.id,
                name: c.name,
                avatar: c.avatar,
                color: c.color,
                online: c.online,
                muted: chatFlags[c.id]?.muted,
                isPinned: chatFlags[c.id]?.pinned ?? c.isPinned,
                isGroup: c.type === "group",
                conversationId: c.conversationId,
                description: c.description,
                joinPolicy: c.joinPolicy,
                inviteCode: c.inviteCode,
                isAdmin: c.isAdmin,
              });
            }}
          />
        )}
        <PwaInstallCapsule
          suppress={Boolean(hasModalOpen || lightbox)}
          guideOpen={pwaGuideOpen}
          onGuideClose={onClosePwaGuide}
        />
      </Suspense>
    </>
  );
}
