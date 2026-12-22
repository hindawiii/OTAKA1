import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, EyeOff, Gamepad2, Globe, Moon, Settings, Sun, Users } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { AnimeTabId } from "./anime/AnimeMangaSection";
import { AppShellBottomNav, AppShellHeader } from "./shared/AppShellNav";
import type { ChatMeta, ForwardTarget } from "./chat/ChatConversation";
import MessagesHub from "./chat/MessagesHub";
import { INITIAL_CHATS, localizeChatThread, type ChatFlagsMap } from "./chat/chat-seeds";
import { getDeferredInstallPrompt, triggerNativeInstall } from "@/lib/pwa";
import type { LightboxMediaItem } from "./shared/MediaLightbox";
import type { DirFilter } from "./profile/FriendsDirectorySheet";
import { DashboardOverlays } from "./dashboard/DashboardOverlays";
import {
  CHAT_FLAGS_KEY,
  SECTION_KEY,
  buildSelfPreviewProfile,
  type Section,
} from "./dashboard/dashboard-utils";
import { useDashboardNotifications } from "./dashboard/useDashboardNotifications";
import { useDashboardProfileState } from "./dashboard/useDashboardProfileState";
import { useAuth } from "@/hooks/useAuth";
import { startPrivateChat, useLiveChats } from "@/hooks/useChatData";
import { useScrollLock } from "@/hooks/useScrollLock";
import { useUserLists, type TrackingStatus } from "@/hooks/useUserLists";
import { supabase } from "@/integrations/supabase/client";
import { CONTENT_REVIEW_MODE } from "@/lib/access-mode";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import { useTheme } from "@/lib/theme";
import type { ProfileVisibility } from "@/lib/privacy-settings";
import type { RankAxisTarget } from "@/lib/profile-progress";
import { normalizeHandleSlug } from "@/lib/public-profile";
import { isValidDropCode, normalizeDropCode } from "@/lib/otaka-drop-code";
import type { SocialUserProfile } from "@/lib/social-graph";
import { useI18n } from "@/lib/i18n";
import { useQueryClient } from "@tanstack/react-query";
import "./styles/otaku-go-dashboard.css";

const AnimeMangaSection = lazy(() => import("./anime/AnimeMangaSection"));
const GamesRoomContent = lazy(() => import("./rooms/GamesRoomContent"));
const DashboardSquareSection = lazy(() =>
  import("./dashboard/DashboardSquareSection").then((m) => ({
    default: m.DashboardSquareSection,
  })),
);
const DashboardProfileSection = lazy(() =>
  import("./dashboard/DashboardProfileSection").then((m) => ({
    default: m.DashboardProfileSection,
  })),
);
const OtakaDropModal = lazy(() => import("./drop/OtakaDropModal"));

export default function OtakuGoDashboard({
  initialSection,
  initialChatUser,
  initialDropCode,
}: {
  initialSection?: Section;
  initialChatUser?: string;
  initialDropCode?: string;
}) {
  const [section, setSectionState] = useState<Section>(() => {
    if (initialSection) return initialSection;
    if (typeof window === "undefined") return "messages";
    const saved = window.localStorage.getItem(SECTION_KEY) as Section | null;
    return saved && ["messages", "square", "games", "anime", "profile"].includes(saved)
      ? saved
      : "messages";
  });

  useEffect(() => {
    if (initialSection) {
      setSectionState(initialSection);
      try {
        window.localStorage.setItem(SECTION_KEY, initialSection);
      } catch {
        /* ignore storage errors */
      }
    }
  }, [initialSection]);

  const [routeDropOpen, setRouteDropOpen] = useState(false);
  const [routeDropCode, setRouteDropCode] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = initialDropCode ?? new URLSearchParams(window.location.search).get("drop") ?? "";
    const clean = normalizeDropCode(raw);
    if (!isValidDropCode(clean)) return;
    setRouteDropCode(clean);
    setRouteDropOpen(true);
    try {
      const nextUrl = new URL(window.location.href);
      if (nextUrl.searchParams.has("drop")) {
        nextUrl.searchParams.delete("drop");
        window.history.replaceState({}, "", nextUrl.pathname + nextUrl.search + nextUrl.hash);
      }
    } catch {
      /* ignore restricted history environments */
    }
  }, [initialDropCode]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [pwaGuideOpen, setPwaGuideOpen] = useState(false);

  const [profileActionsOpen, setProfileActionsOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [friendsDirectoryOpen, setFriendsDirectoryOpen] = useState(false);
  const [friendsDirFilter, setFriendsDirFilter] = useState<DirFilter>("all");
  const [selfPreviewOpen, setSelfPreviewOpen] = useState(false);
  const [activeFriendProfile, setActiveFriendProfile] = useState<SocialUserProfile | null>(null);
  const [profileTab, setProfileTab] = useState<"overview" | "friends" | "badges">("overview");

  const [studioModal, setStudioModal] = useState<{ open: boolean; mode: "avatar" | "cover" }>({
    open: false,
    mode: "cover",
  });
  const [animeFocus, setAnimeFocus] = useState<{
    tab?: AnimeTabId;
    filter?: TrackingStatus | "all";
    focusKey?: number;
  } | null>(null);
  const [lightbox, setLightbox] = useState<{
    items: LightboxMediaItem[];
    initialIndex: number;
  } | null>(null);

  const [chatFlags, setChatFlags] = useState<ChatFlagsMap>(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(window.localStorage.getItem(CHAT_FLAGS_KEY) || "{}");
    } catch {
      return {};
    }
  });
  const [openChat, setOpenChat] = useState<(ChatMeta & { conversationId?: string }) | null>(null);
  const [startChatOpen, setStartChatOpen] = useState(false);

  useScrollLock(
    settingsOpen ||
      notifOpen ||
      aboutOpen ||
      privacyOpen ||
      profileActionsOpen ||
      editProfileOpen ||
      friendsDirectoryOpen ||
      selfPreviewOpen ||
      studioModal.open ||
      Boolean(activeFriendProfile),
  );

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { locale, dict, toggleLocale } = useI18n();
  const dash = dict.dashboard;
  const { theme, setTheme, toggleTheme } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const { chats: liveChats } = useLiveChats(user?.id ?? null, locale);
  const { items: trackingItems } = useUserLists();

  const setSection = useCallback((s: Section) => {
    setSectionState(s);
    if (s !== "anime") {
      setAnimeFocus(null);
    }
    try {
      window.localStorage.setItem(SECTION_KEY, s);
    } catch {
      /* ignore storage errors */
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const triggerAnimeFocus = useCallback(
    (next: { tab?: AnimeTabId; filter?: TrackingStatus | "all" }) => {
      setAnimeFocus((prev) => ({
        ...next,
        focusKey: (prev?.focusKey ?? 0) + 1,
      }));
    },
    [],
  );

  const hasModalOpen =
    notifOpen ||
    settingsOpen ||
    aboutOpen ||
    privacyOpen ||
    editProfileOpen ||
    profileActionsOpen ||
    friendsDirectoryOpen ||
    selfPreviewOpen ||
    studioModal.open ||
    Boolean(activeFriendProfile) ||
    startChatOpen ||
    Boolean(openChat);

  const closeNotifSheet = useCallback(() => setNotifOpen(false), []);

  const {
    notifications,
    unreadNotifs,
    activeToast,
    toastExiting,
    toastPaused,
    setToastPaused,
    toastReplyOpen,
    setToastReplyOpen,
    toastReplyText,
    setToastReplyText,
    toastReplySending,
    toastReplySent,
    toastDragY,
    setToastDragY,
    toastTouchStartY,
    toastReplyInputRef,
    smartToastsEnabled,
    soundEnabled,
    mobilePushEnabled,
    mobilePushHint,
    togglePref,
    handleToggleMobilePush,
    dismissActiveToast,
    handleToastQuickReply,
    executeNotifAction,
    markAllNotificationsRead,
    dismissNotificationById,
  } = useDashboardNotifications({
    userId: user?.id ?? null,
    locale,
    dash,
    liveChats,
    hasModalOpen,
    onCloseNotifSheet: closeNotifSheet,
    onSelectSection: setSection,
    onFocusAnime: triggerAnimeFocus,
    onOpenChat: setOpenChat,
  });

  const prevUnreadNotifsRef = useRef<number | null>(null);
  const [bellRinging, setBellRinging] = useState(false);

  useEffect(() => {
    if (notifOpen || unreadNotifs <= 0) {
      setBellRinging(false);
      prevUnreadNotifsRef.current = unreadNotifs;
      return;
    }

    let burstTimer: number | null = null;
    const triggerRing = () => {
      setBellRinging(false);
      window.requestAnimationFrame(() => {
        setBellRinging(true);
        if (burstTimer) window.clearTimeout(burstTimer);
        burstTimer = window.setTimeout(() => setBellRinging(false), 920);
      });
    };

    const prev = prevUnreadNotifsRef.current;
    prevUnreadNotifsRef.current = unreadNotifs;

    let initTimer: number | null = null;
    if (prev === null || unreadNotifs > prev) {
      initTimer = window.setTimeout(triggerRing, prev === null ? 380 : 20);
    }

    const cadenceTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        triggerRing();
      }
    }, 6000);

    return () => {
      if (initTimer) window.clearTimeout(initTimer);
      if (burstTimer) window.clearTimeout(burstTimer);
      window.clearInterval(cadenceTimer);
    };
  }, [unreadNotifs, notifOpen]);

  const openCoverStudio = useCallback(() => {
    setStudioModal({ open: true, mode: "cover" });
  }, []);

  const {
    privacyPrefs,
    updatePrivacyPrefs,
    profileMedia,
    avatarUrl,
    coverPrimary,
    coverSecondary,
    isDualCover,
    isAutoCover,
    autoCoverSlide,
    copiedToken,
    socialStatus,
    customDisplayName,
    identity,
    socialGraph,
    topFavorites,
    pinnedQuotes,
    resolvedBio,
    learningStats,
    roomPracticed,
    listStats,
    displayName,
    accountHandle,
    profileShareUrl,
    avatarInitial,
    activeStatusMeta,
    activeStatusLabel,
    communityMembers,
    socialStats,
    profileCompleteness,
    profileAchievements,
    unlockedBadgesCount,
    profileProgress,
    profileListRows,
    handleSaveProfileMedia,
    openOwnerCoverLightbox,
    handleSaveTopFavorites,
    handleCopyProfileField,
    handleSaveFullProfile,
    handleAddFriend,
    handleCancelFriendRequest,
    handleUnfriend,
    handleToggleFollow,
  } = useDashboardProfileState({
    section,
    locale,
    dict,
    user: user ?? null,
    trackingItems,
    onOpenLightbox: setLightbox,
    onOpenCoverStudio: openCoverStudio,
  });

  const forwardTargets = useMemo<ForwardTarget[]>(() => {
    const combined = [
      ...liveChats.map((c) => ({
        id: c.id,
        name: c.name,
        avatar: c.avatar,
        color: c.color,
        isGroup: c.isGroup,
        conversationId: c.id,
      })),
      ...INITIAL_CHATS.filter((s) => !liveChats.some((l) => l.id === s.id))
        .map((s) => localizeChatThread(s, locale))
        .map((s) => ({
          id: s.id,
          name: s.name,
          avatar: s.avatar,
          color: s.color,
          isGroup: s.isGroup,
        })),
    ];
    return combined.filter(
      (c) => c.id !== openChat?.id && !chatFlags[c.id]?.deleted && !chatFlags[c.id]?.blocked,
    );
  }, [liveChats, locale, openChat?.id, chatFlags]);

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
    setOpenChat(null);
    setStartChatOpen(false);
    navigate({ to: CONTENT_REVIEW_MODE ? "/dashboard" : "/auth", replace: true });
  };

  const updateChatFlags = useCallback((updater: (prev: ChatFlagsMap) => ChatFlagsMap) => {
    setChatFlags((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(CHAT_FLAGS_KEY, JSON.stringify(next));
      } catch {
        /* ignore storage errors */
      }
      return next;
    });
  }, []);

  const updateFlag = useCallback(
    (id: string, patch: ChatFlagsMap[string]) => {
      updateChatFlags((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
    },
    [updateChatFlags],
  );

  const handleInstallFromSettings = async () => {
    setSettingsOpen(false);
    if (getDeferredInstallPrompt()) {
      const res = await triggerNativeInstall();
      if (res === "accepted") return;
    }
    setPwaGuideOpen(true);
  };

  const handleMessageSocialUser = useCallback(
    async (member: SocialUserProfile) => {
      const existingLive = liveChats.find(
        (c) => c.type === "private" && (c.memberIds?.includes(member.id) || c.name === member.name),
      );
      if (existingLive) {
        setOpenChat({
          id: existingLive.id,
          name: existingLive.name,
          avatar: existingLive.avatar,
          color: existingLive.color,
          online: existingLive.online,
          isGroup: false,
          conversationId: existingLive.id,
        });
        return;
      }

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        member.id,
      );
      if (isSupabaseConfigured() && user?.id && isUuid) {
        try {
          const convId = await startPrivateChat(user.id, member.id);
          setOpenChat({
            id: convId,
            name: member.name,
            avatar: member.avatar || member.name.trim()[0] || dict.common.fallbackInitial,
            color: member.color,
            online: member.online,
            isGroup: false,
            conversationId: convId,
          });
          return;
        } catch {
          /* fall back to direct local conversation */
        }
      }

      const rawSeedMatch = INITIAL_CHATS.find(
        (c) =>
          !c.isGroup &&
          (c.name === member.name || localizeChatThread(c, locale).name === member.name),
      );
      const seedMatch = rawSeedMatch ? localizeChatThread(rawSeedMatch, locale) : undefined;
      setOpenChat({
        id: seedMatch?.id ?? `social-${member.id}`,
        name: member.name,
        avatar: member.avatar || member.name.trim()[0] || dict.common.fallbackInitial,
        color: seedMatch?.color ?? member.color,
        online: member.online,
        isGroup: false,
      });
    },
    [dict.common.fallbackInitial, liveChats, locale, user?.id],
  );

  const handledChatUserRef = useRef<string | null>(null);
  useEffect(() => {
    if (!initialChatUser || handledChatUserRef.current === initialChatUser) return;
    const match = communityMembers.find(
      (m) =>
        m.id === initialChatUser ||
        normalizeHandleSlug(m.handle) === normalizeHandleSlug(initialChatUser),
    );
    if (!match) return;
    handledChatUserRef.current = initialChatUser;
    setSection("messages");
    void handleMessageSocialUser(match);
    void navigate({ to: "/dashboard", search: { section: "messages" }, replace: true });
  }, [communityMembers, handleMessageSocialUser, initialChatUser, navigate, setSection]);

  const presenceLabel: Record<ProfileVisibility, { Icon: typeof Globe; text: string }> = {
    public: { Icon: Globe, text: dash.presence.public },
    friends: { Icon: Users, text: dash.presence.friends },
    hidden: { Icon: EyeOff, text: dash.presence.hidden },
  };
  const ActivePresenceIcon = presenceLabel[privacyPrefs.locationPresenceVisibility].Icon;

  const handleRankAxisNavigate = (target: RankAxisTarget) => {
    if (target === "anime") {
      triggerAnimeFocus({ tab: "tracking", filter: "all" });
      setSection("anime");
    } else if (target === "games") {
      setSection("games");
    } else if (target === "room") {
      void navigate({ to: "/room/$id", params: { id: "jp" } });
    } else {
      setProfileTab("badges");
    }
  };

  if (!CONTENT_REVIEW_MODE && !authLoading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <Link to="/auth">{dict.auth.signInLink}</Link>
      </div>
    );
  }
  if (!CONTENT_REVIEW_MODE && authLoading) return <div className="min-h-screen bg-background" />;

  const selfPreviewProfile = buildSelfPreviewProfile({
    displayName,
    accountHandle,
    identity,
    avatarUrl,
    avatarFocal: profileMedia.avatarFocal,
    privacyPrefs,
    resolvedBio,
    otakuRankTitle: profileProgress.rankTitle,
    activeStatusLabel,
    activeStatusColor: activeStatusMeta.color,
    topAnime: topFavorites.anime,
    topCharacters: topFavorites.characters,
    topGames: topFavorites.games,
    socialStats,
    profileXp: profileProgress.totalXp,
    coverPrimary,
    coverPrimaryFocal: profileMedia.coverPrimaryFocal,
    coverSecondary,
    coverSecondaryFocal: profileMedia.coverSecondaryFocal,
    isAutoCover,
    isDualCover,
    pinnedQuotes,
    unlockedBadgesCount,
    totalBadgesCount: profileAchievements.length,
    listStats,
  });

  return (
    <div className="ogd-root">
      <AppShellHeader
        activeSection={section}
        onSelectSection={setSection}
        rightSlot={
          <div className="ogd-smart-capsule" role="toolbar" aria-label={dict.header.quickTools}>
            <button
              type="button"
              className="ogd-capsule-btn ogd-lang-toggle"
              aria-label={
                locale === "ar" ? dict.header.switchToEnglish : dict.header.switchToArabic
              }
              title={locale === "ar" ? dict.header.switchToEnglish : dict.header.switchToArabic}
              onClick={toggleLocale}
            >
              {locale === "ar" ? dict.common.shortEn : dict.common.shortAr}
            </button>

            <span className="ogd-capsule-sep" aria-hidden="true" />

            <button
              type="button"
              className="ogd-capsule-btn ogd-theme-toggle"
              aria-label={theme === "dark" ? dict.header.switchToLight : dict.header.switchToDark}
              title={theme === "dark" ? dict.header.lightTitle : dict.header.darkTitle}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <span className="ogd-capsule-sep" aria-hidden="true" />

            <button
              type="button"
              className={`ogd-capsule-btn ogd-notif-btn ${notifOpen ? "active" : ""} ${unreadNotifs > 0 && !notifOpen ? "has-unread" : ""} ${bellRinging ? "is-ringing" : ""}`}
              aria-label={dict.header.notifications}
              aria-expanded={notifOpen}
              onClick={() => {
                setSettingsOpen(false);
                setNotifOpen((v) => !v);
                if (activeToast) dismissActiveToast();
              }}
            >
              <Bell size={16} className="ogd-bell-icon" aria-hidden="true" />
              {unreadNotifs > 0 && (
                <span className="ogd-capsule-badge tabular-nums">
                  {unreadNotifs > 99 ? "99+" : unreadNotifs}
                </span>
              )}
            </button>

            <span className="ogd-capsule-sep" aria-hidden="true" />

            <button
              type="button"
              className={`ogd-capsule-btn ${settingsOpen ? "active" : ""}`}
              aria-label={dict.header.settings}
              aria-expanded={settingsOpen}
              onClick={() => {
                setNotifOpen(false);
                setSettingsOpen((v) => !v);
              }}
            >
              <Settings size={16} />
            </button>
          </div>
        }
      />

      <div className="ogd-main">
        {section === "messages" && (
          <MessagesHub
            userId={user?.id ?? null}
            liveChats={liveChats}
            chatFlags={chatFlags}
            onUpdateFlags={updateChatFlags}
            onOpenChat={(c) => setOpenChat(c)}
            onOpenNewChat={() => setStartChatOpen(true)}
          />
        )}

        {section === "square" && (
          <Suspense fallback={<div style={{ minHeight: 240 }} />}>
            <DashboardSquareSection roomPracticed={roomPracticed} />
          </Suspense>
        )}

        {section === "games" && (
          <div>
            <div className="ogd-section-header ogd-animate-in">
              <h2>
                <Gamepad2 size={22} /> {dash.gamesHeader.title}
              </h2>
            </div>
            <Suspense fallback={<div style={{ minHeight: 240 }} />}>
              <GamesRoomContent tab={0} color="var(--otk-gold-ink, #F39C12)" />
            </Suspense>
          </div>
        )}

        {section === "anime" && (
          <Suspense fallback={<div style={{ minHeight: 280 }} />}>
            <AnimeMangaSection
              initialTab={animeFocus?.tab}
              initialTrackingFilter={animeFocus?.filter}
              focusKey={animeFocus?.focusKey}
            />
          </Suspense>
        )}

        {section === "profile" && (
          <Suspense fallback={<div style={{ minHeight: 320 }} />}>
            <DashboardProfileSection
              displayName={displayName}
              accountHandle={accountHandle}
              profileShareUrl={profileShareUrl}
              avatarUrl={avatarUrl}
              avatarFocal={profileMedia.avatarFocal}
              avatarInitial={avatarInitial}
              coverPrimary={coverPrimary}
              coverPrimaryFocal={profileMedia.coverPrimaryFocal}
              coverSecondary={coverSecondary}
              coverSecondaryFocal={profileMedia.coverSecondaryFocal}
              isDualCover={isDualCover}
              isAutoCover={isAutoCover}
              autoCoverSlide={autoCoverSlide}
              resolvedBio={resolvedBio}
              identity={identity}
              activeStatusLabel={activeStatusLabel}
              activeStatusColor={activeStatusMeta.color}
              presenceVisibility={privacyPrefs.locationPresenceVisibility}
              PresenceIcon={ActivePresenceIcon}
              presenceText={presenceLabel[privacyPrefs.locationPresenceVisibility].text}
              profileCompletenessPercent={profileCompleteness.percent}
              socialStats={socialStats}
              profileProgress={profileProgress}
              profileAchievements={profileAchievements}
              unlockedBadgesCount={unlockedBadgesCount}
              profileListRows={profileListRows}
              topFavorites={topFavorites}
              pinnedQuotes={pinnedQuotes}
              learningStats={learningStats}
              communityMembers={communityMembers}
              socialGraph={socialGraph}
              profileTab={profileTab}
              copiedToken={copiedToken}
              onSetProfileTab={setProfileTab}
              onOpenPrivacy={() => setPrivacyOpen(true)}
              onOpenEditProfile={() => setEditProfileOpen(true)}
              onOpenSelfPreview={() => setSelfPreviewOpen(true)}
              onOpenProfileActions={() => setProfileActionsOpen(true)}
              onOpenFriendsDirectory={(filter = "all") => {
                setFriendsDirFilter(filter);
                setFriendsDirectoryOpen(true);
              }}
              onSelectFriendProfile={setActiveFriendProfile}
              onOpenStudioModal={(mode) => setStudioModal({ open: true, mode })}
              onOpenLightbox={setLightbox}
              onOpenCoverLightbox={openOwnerCoverLightbox}
              onCopyField={(token, value) => void handleCopyProfileField(token, value)}
              onSaveFavorites={handleSaveTopFavorites}
              onOpenQuotesTab={() => {
                triggerAnimeFocus({ tab: "quotes", filter: "all" });
                setSection("anime");
              }}
              onOpenTrackingStatus={(status) => {
                triggerAnimeFocus({ tab: "tracking", filter: status });
                setSection("anime");
              }}
              onRankAxisNavigate={handleRankAxisNavigate}
            />
          </Suspense>
        )}
      </div>

      <AppShellBottomNav activeSection={section} onSelectSection={setSection} />

      <DashboardOverlays
        userId={user?.id ?? null}
        theme={theme}
        onSetTheme={setTheme}
        hasModalOpen={hasModalOpen}
        activeToast={activeToast}
        toastExiting={toastExiting}
        toastPaused={toastPaused}
        toastReplyOpen={toastReplyOpen}
        toastReplySent={toastReplySent}
        toastReplyText={toastReplyText}
        toastReplySending={toastReplySending}
        toastDragY={toastDragY}
        toastTouchStartYRef={toastTouchStartY}
        toastReplyInputRef={toastReplyInputRef}
        onSetToastPaused={setToastPaused}
        onSetToastDragY={setToastDragY}
        onSetToastReplyOpen={setToastReplyOpen}
        onSetToastReplyText={setToastReplyText}
        onDismissActiveToast={dismissActiveToast}
        onExecuteNotifAction={executeNotifAction}
        onSubmitQuickReply={() => void handleToastQuickReply()}
        notifOpen={notifOpen}
        notifications={notifications}
        unreadNotifs={unreadNotifs}
        onCloseNotif={closeNotifSheet}
        onMarkAllRead={markAllNotificationsRead}
        onDismissNotif={dismissNotificationById}
        settingsOpen={settingsOpen}
        onSetSettingsOpen={setSettingsOpen}
        aboutOpen={aboutOpen}
        onSetAboutOpen={setAboutOpen}
        privacyOpen={privacyOpen}
        onSetPrivacyOpen={setPrivacyOpen}
        privacyPrefs={privacyPrefs}
        onUpdatePrivacyPrefs={updatePrivacyPrefs}
        smartToastsEnabled={smartToastsEnabled}
        soundEnabled={soundEnabled}
        mobilePushEnabled={mobilePushEnabled}
        mobilePushHint={mobilePushHint}
        presenceText={presenceLabel[privacyPrefs.locationPresenceVisibility].text}
        onTogglePref={togglePref}
        onToggleMobilePush={() => void handleToggleMobilePush()}
        onInstallApp={() => void handleInstallFromSettings()}
        onSignOut={() => void handleSignOut()}
        onGoToAuth={() => void navigate({ to: "/auth" })}
        onOpenProfileSection={() => setSection("profile")}
        lightbox={lightbox}
        onSetLightbox={setLightbox}
        studioModal={studioModal}
        onSetStudioModal={setStudioModal}
        profileMedia={profileMedia}
        avatarUrl={avatarUrl}
        avatarInitial={avatarInitial}
        avatarLabel={dash.profile.avatarLabel}
        displayName={displayName}
        customDisplayName={customDisplayName}
        accountHandle={accountHandle}
        profileShareUrl={profileShareUrl}
        copiedToken={copiedToken}
        resolvedBio={resolvedBio}
        identity={identity}
        socialStatus={socialStatus}
        onSaveProfileMedia={handleSaveProfileMedia}
        editProfileOpen={editProfileOpen}
        onSetEditProfileOpen={setEditProfileOpen}
        onSaveFullProfile={handleSaveFullProfile}
        profileActionsOpen={profileActionsOpen}
        onSetProfileActionsOpen={setProfileActionsOpen}
        onCopyProfileLink={() => void handleCopyProfileField("link", profileShareUrl)}
        friendsDirectoryOpen={friendsDirectoryOpen}
        friendsDirFilter={friendsDirFilter}
        onSetFriendsDirectoryOpen={setFriendsDirectoryOpen}
        communityMembers={communityMembers}
        socialGraph={socialGraph}
        selfPreviewOpen={selfPreviewOpen}
        onSetSelfPreviewOpen={setSelfPreviewOpen}
        activeFriendProfile={activeFriendProfile}
        onSetActiveFriendProfile={setActiveFriendProfile}
        selfPreviewProfile={selfPreviewProfile}
        onAddFriend={handleAddFriend}
        onCancelFriendRequest={handleCancelFriendRequest}
        onUnfriend={handleUnfriend}
        onToggleFollow={handleToggleFollow}
        onMessageSocialUser={(member) => void handleMessageSocialUser(member)}
        openChat={openChat}
        onSetOpenChat={setOpenChat}
        chatFlags={chatFlags}
        forwardTargets={forwardTargets}
        onUpdateFlag={updateFlag}
        startChatOpen={startChatOpen}
        onSetStartChatOpen={setStartChatOpen}
        pwaGuideOpen={pwaGuideOpen}
        onClosePwaGuide={() => setPwaGuideOpen(false)}
      />

      {routeDropOpen && (
        <Suspense fallback={null}>
          <OtakaDropModal
            open={routeDropOpen}
            onClose={() => {
              setRouteDropOpen(false);
              setRouteDropCode("");
            }}
            initialMode="receive"
            initialCode={routeDropCode}
          />
        </Suspense>
      )}
    </div>
  );
}
