import { useCallback, useEffect, useRef, useState } from "react";
import { computeProfileProgress } from "../../lib/profile-progress";
import { getProfileShareUrl, normalizeHandleSlug } from "../../lib/public-profile";
import { emitSmartNotification } from "../../lib/smart-notifications";
import type {
  FriendshipStatus,
  RelationshipRecord,
  SocialUserProfile,
} from "../../lib/social-graph";
import { interpolate, type I18nDictionary, type Locale } from "../../lib/i18n";
import type { LightboxMediaItem } from "../shared/MediaLightbox";
import type { PreviewPerspective } from "./ProfilePublicView";

type UsePublicProfileViewStateOptions = {
  profile: SocialUserProfile;
  relationship: RelationshipRecord;
  isSelfPreview: boolean;
  locale: Locale;
  dict: I18nDictionary;
};

export function usePublicProfileViewState({
  profile,
  relationship,
  isSelfPreview,
  locale,
  dict,
}: UsePublicProfileViewStateOptions) {
  const pp = dict.dashboard.publicProfile;
  const pr = dict.dashboard.profile;
  const pres = dict.dashboard.presence;

  const [unfriendConfirm, setUnfriendConfirm] = useState(false);
  const [copiedField, setCopiedField] = useState<"handle" | "link" | null>(null);
  const [subTab, setSubTab] = useState<"overview" | "friends" | "badges">("overview");
  const [networkFocus, setNetworkFocus] = useState<"friends" | "followers" | "following">(
    "friends",
  );
  const [previewRole, setPreviewRole] = useState<PreviewPerspective>("public");
  const [autoCoverSlide, setAutoCoverSlide] = useState<0 | 1>(0);
  const [previewActionHint, setPreviewActionHint] = useState<string | null>(null);
  const [failedMediaUrls, setFailedMediaUrls] = useState<Record<string, boolean>>({});
  const tabsSectionRef = useRef<HTMLDivElement>(null);

  const [sandboxFriendship, setSandboxFriendship] = useState<FriendshipStatus>("none");
  const [sandboxFollowing, setSandboxFollowing] = useState(false);
  const [sandboxComposerOpen, setSandboxComposerOpen] = useState(false);
  const [sandboxMessageText, setSandboxMessageText] = useState("");
  const [sandboxSentMessage, setSandboxSentMessage] = useState<string | null>(null);
  const [photoLightbox, setPhotoLightbox] = useState<{
    items: LightboxMediaItem[];
    initialIndex: number;
  } | null>(null);
  const [photoLockNotice, setPhotoLockNotice] = useState<string | null>(null);

  const hasValidMediaUrl = (url?: string | null): url is string =>
    Boolean(url && !failedMediaUrls[url]);

  const markMediaFailed = useCallback((url?: string | null) => {
    if (!url) return;
    setFailedMediaUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  useEffect(() => {
    setUnfriendConfirm(false);
    setCopiedField(null);
    setSubTab("overview");
    setNetworkFocus("friends");
    setPreviewRole("public");
    setAutoCoverSlide(0);
    setPreviewActionHint(null);
    setSandboxFriendship("none");
    setSandboxFollowing(false);
    setSandboxComposerOpen(false);
    setSandboxMessageText("");
    setSandboxSentMessage(null);
  }, [profile.id, isSelfPreview]);

  useEffect(() => {
    setPhotoLightbox(null);
    setPhotoLockNotice(null);
  }, [profile.id, previewRole, isSelfPreview]);

  useEffect(() => {
    if (!previewActionHint) return;
    const timer = window.setTimeout(() => setPreviewActionHint(null), 3600);
    return () => window.clearTimeout(timer);
  }, [previewActionHint]);

  useEffect(() => {
    if (!photoLockNotice) return;
    const timer = window.setTimeout(() => setPhotoLockNotice(null), 3400);
    return () => window.clearTimeout(timer);
  }, [photoLockNotice]);

  useEffect(() => {
    if (profile.coverMode !== "auto" || (!profile.coverPrimary && !profile.coverSecondary)) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setAutoCoverSlide((prev) => (prev === 0 ? 1 : 0));
    }, 6000);
    return () => window.clearInterval(timer);
  }, [profile]);

  const initial = profile.name.trim()[0]?.toUpperCase() || dict.common.fallbackInitial;
  const handleSlug = normalizeHandleSlug(profile.handle);
  const shareUrl = getProfileShareUrl(profile.handle);

  const copyText = useCallback(async (field: "handle" | "link", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1600);
    } catch {
      /* ignore clipboard unavailability */
    }
  }, []);

  const priv = profile.privacy ?? {
    locationPresenceVisibility: "friends",
    profilePhotosVisibility: "public",
    showOnlineStatus: true,
    allowMessagesFrom: "everyone",
  };

  const viewerIsFriend = isSelfPreview
    ? previewRole === "friend"
    : relationship.friendship === "friends";

  const canSeePresenceLocation =
    priv.locationPresenceVisibility === "public" ||
    (priv.locationPresenceVisibility === "friends" && viewerIsFriend);

  const photosVisibility = priv.profilePhotosVisibility ?? "public";
  const canInspectPhotos =
    photosVisibility === "public" || (photosVisibility === "friends" && viewerIsFriend);

  const canSeeOnlineDot = (priv.showOnlineStatus ?? true) && canSeePresenceLocation;
  const canMessageVisitor = (priv.allowMessagesFrom ?? "everyone") === "everyone" || viewerIsFriend;

  const presenceScopeLabel =
    priv.locationPresenceVisibility === "public"
      ? pres.publicFull
      : priv.locationPresenceVisibility === "friends"
        ? pres.friends
        : pres.hiddenFull;

  const activeRelationship: RelationshipRecord = isSelfPreview
    ? previewRole === "friend"
      ? {
          friendship: sandboxFriendship === "none" ? "friends" : sandboxFriendship,
          following: sandboxFollowing,
        }
      : {
          friendship: sandboxFriendship,
          following: sandboxFollowing,
        }
    : relationship;

  const handleSwitchRole = (role: PreviewPerspective) => {
    setPreviewRole(role);
    setSandboxFriendship(role === "friend" ? "friends" : "none");
    setSandboxFollowing(role === "friend");
    setSandboxComposerOpen(false);
    setSandboxSentMessage(null);
    setUnfriendConfirm(false);
    setPreviewActionHint(null);
  };

  const handleSandboxSendTestMessage = () => {
    const cleaned = sandboxMessageText.trim();
    if (!cleaned) return;
    setSandboxSentMessage(cleaned);
    setSandboxMessageText("");
    setSandboxComposerOpen(false);
    emitSmartNotification({
      category: "message",
      title: interpolate(pp.sandboxTestNotifTitle, { name: profile.name }),
      body: cleaned,
      action: { type: "profile" },
    });
    setPreviewActionHint(pp.sandboxTestNotifSent);
  };

  const followerDelta = isSelfPreview
    ? sandboxFollowing && previewRole === "public"
      ? 1
      : 0
    : relationship.following
      ? 1
      : 0;

  const visitorProgress = computeProfileProgress({
    watchingCount: profile.listSummary?.watching ?? 0,
    completedCount: profile.listSummary?.completed ?? 0,
    bestScore: Math.max(0, Math.round(profile.xp * 0.28)),
    learningXp: Math.max(0, Math.round(profile.xp * 0.18)),
    practicedTotal: Math.max(2, (profile.badgesSummary?.unlocked ?? 2) * 3),
    unlockedBadgesCount: profile.badgesSummary?.unlocked ?? 2,
    totalBadgesCount: profile.badgesSummary?.total ?? 8,
    locale,
  });

  const validAvatarUrl = hasValidMediaUrl(profile.avatar) ? profile.avatar : null;
  const validCoverPrimary = hasValidMediaUrl(profile.coverPrimary) ? profile.coverPrimary : null;
  const validCoverSecondary = hasValidMediaUrl(profile.coverSecondary)
    ? profile.coverSecondary
    : null;

  const isDual =
    profile.coverMode === "dual" || (!profile.coverMode && Boolean(validCoverSecondary));
  const isAuto = profile.coverMode === "auto";

  const coverGallery: LightboxMediaItem[] = [];
  if (validCoverPrimary) {
    coverGallery.push({
      src: validCoverPrimary,
      alt: interpolate(pr.coverAlt, { name: profile.name }),
      label: isDual || isAuto ? pr.coverPrimaryLabel : pr.coverSingleLabel,
    });
  }
  if ((isDual || isAuto) && validCoverSecondary) {
    coverGallery.push({
      src: validCoverSecondary,
      alt: interpolate(pr.coverSecondAlt, { name: profile.name }),
      label: pr.coverSecondaryLabel,
    });
  }

  const triggerPhotoLockNotice = () => {
    setPhotoLockNotice(
      photosVisibility === "friends" ? pp.photoLockedFriends : pp.photoLockedOwner,
    );
  };

  const handleInspectCover = (slideIndex = 0) => {
    if (coverGallery.length === 0) return;
    if (!canInspectPhotos) {
      triggerPhotoLockNotice();
      return;
    }
    setPhotoLightbox({
      items: coverGallery,
      initialIndex: Math.max(0, Math.min(slideIndex, coverGallery.length - 1)),
    });
  };

  const handleInspectAvatar = () => {
    if (!validAvatarUrl) return;
    if (!canInspectPhotos) {
      triggerPhotoLockNotice();
      return;
    }
    setPhotoLightbox({
      items: [
        {
          src: validAvatarUrl,
          alt: interpolate(pr.avatarAlt, { name: profile.name }),
          label: pr.avatarLabel,
        },
      ],
      initialIndex: 0,
    });
  };

  const jumpToNetworkFocus = (focus: "friends" | "followers" | "following") => {
    setNetworkFocus(focus);
    setSubTab("friends");
    window.requestAnimationFrame(() => {
      tabsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const jumpToBadgesTab = () => {
    setSubTab("badges");
    window.requestAnimationFrame(() => {
      tabsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return {
    initial,
    handleSlug,
    shareUrl,
    unfriendConfirm,
    setUnfriendConfirm,
    copiedField,
    copyText,
    subTab,
    setSubTab,
    networkFocus,
    setNetworkFocus,
    previewRole,
    handleSwitchRole,
    autoCoverSlide,
    previewActionHint,
    setPreviewActionHint,
    tabsSectionRef,
    sandboxFollowing,
    setSandboxFriendship,
    setSandboxFollowing,
    sandboxComposerOpen,
    setSandboxComposerOpen,
    sandboxMessageText,
    setSandboxMessageText,
    sandboxSentMessage,
    handleSandboxSendTestMessage,
    photoLightbox,
    setPhotoLightbox,
    photoLockNotice,
    canSeePresenceLocation,
    photosVisibility,
    canInspectPhotos,
    canSeeOnlineDot,
    canMessageVisitor,
    presenceScopeLabel,
    activeRelationship,
    followerDelta,
    visitorProgress,
    validAvatarUrl,
    validCoverPrimary,
    validCoverSecondary,
    isDual,
    isAuto,
    coverGallery,
    markMediaFailed,
    handleInspectCover,
    handleInspectAvatar,
    jumpToNetworkFocus,
    jumpToBadgesTab,
  };
}
