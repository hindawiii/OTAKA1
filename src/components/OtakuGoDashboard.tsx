import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Bell,
  Bookmark,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Copy,
  Edit3,
  ExternalLink,
  EyeOff,
  Gamepad2,
  Globe,
  Heart,
  Landmark,
  Languages,
  Link2,
  List,
  MapPin,
  Medal,
  MessageSquare,
  Moon,
  Palette,
  PauseCircle,
  Play,
  ScanEye,
  Send,
  Settings,
  Sparkles,
  Sun,
  Tv,
  User,
  Users,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { AnimeTabId } from "./anime/AnimeMangaSection";
import { ArenaSectionIcon } from "./SectionIcons";
import { AppShellBottomNav, AppShellHeader, type AppSectionId } from "./shared/AppShellNav";
import type { ChatMeta, ForwardTarget } from "./chat/ChatConversation";
import MessagesHub from "./chat/MessagesHub";
import TopFavoritesShowcase from "./profile/TopFavoritesShowcase";
import PwaInstallCapsule from "./pwa/PwaInstallCapsule";
import { INITIAL_CHATS, type ChatFlagsMap } from "./chat/chat-seeds";
import {
  dispatchMobilePushNotification,
  getDeferredInstallPrompt,
  getPushPermissionState,
  loadPushNotificationsEnabled,
  requestMobilePushPermission,
  savePushNotificationsEnabled,
  triggerNativeInstall,
} from "@/lib/pwa";

import type { LightboxMediaItem } from "./MediaLightbox";

const AnimeMangaSection = lazy(() => import("./anime/AnimeMangaSection"));
const GamesRoomContent = lazy(() => import("./rooms/GamesRoomContent"));
const MediaLightbox = lazy(() => import("./MediaLightbox"));
const ReferralMatrix = lazy(() => import("./ReferralMatrix"));
const ChatConversation = lazy(() => import("./chat/ChatConversation"));
const StartChatModal = lazy(() => import("./chat/StartChatModal"));
const EditProfileModal = lazy(() => import("./profile/EditProfileModal"));
const FriendProfileSheet = lazy(() => import("./profile/FriendProfileSheet"));
const ProfileMediaModal = lazy(() => import("./profile/ProfileMediaModal"));
import AboutOtakaSheet from "./profile/AboutOtakaSheet";
import FriendsDirectorySheet from "./profile/FriendsDirectorySheet";
import NotificationsHubSheet from "./profile/NotificationsHubSheet";
import { getNotifMeta } from "./profile/notif-meta";
import PrivacySettingsSheet from "./profile/PrivacySettingsSheet";
import ProfileActionsSheet from "./profile/ProfileActionsSheet";
import SettingsMenuSheet from "./profile/SettingsMenuSheet";
import { useAuth } from "@/hooks/useAuth";
import {
  listOtherProfiles,
  sendTextMessage,
  startPrivateChat,
  updateParticipantFlags,
  useLiveChats,
} from "@/hooks/useChatData";
import { useScrollLock } from "@/hooks/useScrollLock";
import { useUserLists, type TrackingStatus } from "@/hooks/useUserLists";
import { supabase } from "@/integrations/supabase/client";
import { CONTENT_REVIEW_MODE } from "@/lib/access-mode";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import { useTheme } from "@/lib/theme";
import {
  loadPrivacyPrefs,
  savePrivacyPrefs,
  type PrivacyPreferences,
  type ProfileVisibility,
} from "@/lib/privacy-settings";
import {
  coalesceNotificationQueue,
  loadSmartNotifications,
  saveQuickReplyLocal,
  saveSmartNotifications,
  SMART_NOTIFY_EVENT,
  type SmartNotifAction,
  type SmartNotification,
} from "@/lib/smart-notifications";
import {
  computeProfileCompleteness,
  DEFAULT_TOP_FAVORITES,
  hydrateProfileMedia,
  loadCustomDisplayName,
  loadProfileIdentity,
  loadProfileMedia,
  loadSocialStatus,
  loadTopFavorites,
  OTK_PROFILE_SYNC_EVENT,
  parseProfileTags,
  saveCustomDisplayName,
  saveProfileIdentity,
  saveProfileMedia,
  saveSocialStatus,
  saveTopFavorites,
  SOCIAL_STATUS_OPTIONS,
  type ProfileIdentityDetails,
  type ProfileMediaConfig,
  type SocialStatusId,
  type TopFavoritesState,
} from "@/lib/profile-customization";
import {
  countSocialStats,
  getRelationship,
  loadSocialGraph,
  saveSocialGraph,
  SEEDED_COMMUNITY_MEMBERS,
  type SocialGraphState,
  type SocialUserProfile,
} from "@/lib/social-graph";
import { getPinnedQuoteObjects, loadSavedQuoteIds } from "@/lib/anime-quotes";
import { getProfileLearningStats, loadRoomProgress } from "@/lib/language-progress";
import { computeProfileProgress, type RankAxisTarget } from "@/lib/profile-progress";
import { getProfileShareUrl, normalizeHandleSlug } from "@/lib/public-profile";
import { useQueryClient } from "@tanstack/react-query";
import "./otaku-go-dashboard.css";

type Section = AppSectionId;

const SECTION_KEY = "ogd:section:v2";
const BIO_KEY = "ogd:bio";
const PREF_TOASTS_KEY = "ogd:pref:smart-toasts";
const PREF_SOUND_KEY = "ogd:pref:sound";
const CHAT_FLAGS_KEY = "ogd:chatflags";
const BEST_SCORE_KEY = "otaka:games:best";
const DEFAULT_BIO = "عاشق للأنمي وتعلم اليابانية — أشارك في تحديات الساحة والرسوم.";

function readBoolPref(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  const v = window.localStorage.getItem(key);
  if (v === null) return fallback;
  return v !== "false";
}

export default function OtakuGoDashboard({
  initialSection,
  initialChatUser,
}: {
  initialSection?: Section;
  initialChatUser?: string;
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

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Smart Notifications Center & Sequential Single-Slot Queue
  const [notifications, setNotifications] = useState<SmartNotification[]>(() =>
    loadSmartNotifications(),
  );
  const [toastQueue, setToastQueue] = useState<SmartNotification[]>([]);
  const [activeToast, setActiveToast] = useState<SmartNotification | null>(null);
  const [toastExiting, setToastExiting] = useState(false);
  const [toastPaused, setToastPaused] = useState(false);
  const [toastReplyOpen, setToastReplyOpen] = useState(false);
  const [toastReplyText, setToastReplyText] = useState("");
  const [toastReplySending, setToastReplySending] = useState(false);
  const [toastReplySent, setToastReplySent] = useState(false);
  const [toastDragY, setToastDragY] = useState(0);

  // App Preferences
  const [smartToastsEnabled, setSmartToastsEnabled] = useState(() =>
    readBoolPref(PREF_TOASTS_KEY, true),
  );
  const [soundEnabled, setSoundEnabled] = useState(() => readBoolPref(PREF_SOUND_KEY, true));
  const [mobilePushEnabled, setMobilePushEnabled] = useState(() => {
    if (typeof window === "undefined") return false;
    return loadPushNotificationsEnabled() && getPushPermissionState() === "granted";
  });
  const [mobilePushHint, setMobilePushHint] = useState<string | null>(null);
  const [pwaGuideOpen, setPwaGuideOpen] = useState(false);

  const [profileActionsOpen, setProfileActionsOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [friendsDirectoryOpen, setFriendsDirectoryOpen] = useState(false);
  const [selfPreviewOpen, setSelfPreviewOpen] = useState(false);
  const [activeFriendProfile, setActiveFriendProfile] = useState<SocialUserProfile | null>(null);
  const [profileTab, setProfileTab] = useState<"overview" | "friends" | "badges">("overview");
  const [autoCoverSlide, setAutoCoverSlide] = useState<0 | 1>(0);
  const [copiedToken, setCopiedToken] = useState<"handle" | "link" | "title" | null>(null);

  const [studioModal, setStudioModal] = useState<{ open: boolean; mode: "avatar" | "cover" }>({
    open: false,
    mode: "cover",
  });
  const [animeFocus, setAnimeFocus] = useState<{
    tab?: AnimeTabId;
    filter?: TrackingStatus | "all";
  } | null>(null);
  const [privacyPrefs, setPrivacyPrefs] = useState<PrivacyPreferences>(() => loadPrivacyPrefs());

  const [profileMedia, setProfileMedia] = useState<ProfileMediaConfig>(() => loadProfileMedia());
  const avatarUrl = profileMedia.avatarUrl;
  const coverPrimary = profileMedia.coverPrimary;
  const coverSecondary = profileMedia.coverSecondary;
  const isDualCover = profileMedia.coverMode === "dual";
  const isAutoCover = profileMedia.coverMode === "auto";

  const [socialStatus, setSocialStatus] = useState<SocialStatusId>(() => loadSocialStatus());
  const [customDisplayName, setCustomDisplayName] = useState<string>(() => loadCustomDisplayName());
  const [identity, setIdentity] = useState<ProfileIdentityDetails>(() => loadProfileIdentity());
  const [socialGraph, setSocialGraph] = useState<SocialGraphState>(() => loadSocialGraph());
  const [liveProfiles, setLiveProfiles] = useState<SocialUserProfile[]>([]);
  const [topFavorites, setTopFavorites] = useState<TopFavoritesState>(() => loadTopFavorites());
  const [pinnedQuotes, setPinnedQuotes] = useState(() => getPinnedQuoteObjects());
  const [savedQuotesCount, setSavedQuotesCount] = useState(() => loadSavedQuoteIds().length);

  const [bio, setBio] = useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_BIO;
    return window.localStorage.getItem(BIO_KEY) ?? DEFAULT_BIO;
  });

  const [bestScore, setBestScore] = useState(0);
  const [learningStats, setLearningStats] = useState(() => getProfileLearningStats());
  const [roomPracticed, setRoomPracticed] = useState(() => ({
    jp: loadRoomProgress("jp").practicedIds.length,
    en: loadRoomProgress("en").practicedIds.length,
    ar: loadRoomProgress("ar").practicedIds.length,
  }));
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

  const toastTouchStartY = useRef<number | null>(null);
  const toastReplyInputRef = useRef<HTMLInputElement>(null);
  const didSeedToastsRef = useRef(false);

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { theme, setTheme, toggleTheme } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const { chats: liveChats } = useLiveChats(user?.id ?? null);
  const { items: trackingItems } = useUserLists();

  useEffect(() => {
    saveSmartNotifications(notifications);
  }, [notifications]);

  // Seed unread smart notifications cleanly on mount (works on both mobile & desktop)
  useEffect(() => {
    if (typeof window === "undefined" || !smartToastsEnabled || didSeedToastsRef.current) return;
    didSeedToastsRef.current = true;
    const unreadSlice = notifications.filter((n) => !n.read).slice(0, 2);
    if (unreadSlice.length === 0) return;
    const t = window.setTimeout(() => {
      setToastQueue((prev) => unreadSlice.reduce(coalesceNotificationQueue, prev));
    }, 900);
    return () => clearTimeout(t);
    // Intentionally triggers once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [smartToastsEnabled]);

  // Listen for live in-app smart notifications (e.g., pinning an anime quote)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onSmartNotify = (ev: Event) => {
      const detail = (ev as CustomEvent<SmartNotification>).detail;
      if (!detail) return;
      setNotifications((prev) => [detail, ...prev.filter((n) => n.id !== detail.id)].slice(0, 25));
      if (smartToastsEnabled) {
        setToastQueue((prev) => coalesceNotificationQueue(prev, detail));
      }
      if (mobilePushEnabled && document.visibilityState === "hidden") {
        void dispatchMobilePushNotification(detail.title, detail.body, "/dashboard");
      }
    };
    window.addEventListener(SMART_NOTIFY_EVENT, onSmartNotify);
    return () => window.removeEventListener(SMART_NOTIFY_EVENT, onSmartNotify);
  }, [mobilePushEnabled, smartToastsEnabled]);

  // Promote next notification into the single visible slot only when context is uncluttered
  useEffect(() => {
    if (activeToast || toastExiting || toastQueue.length === 0) return;
    if (
      !smartToastsEnabled ||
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
      openChat
    )
      return;
    const [next, ...rest] = toastQueue;
    setToastQueue(rest);
    setToastPaused(false);
    setToastReplyOpen(false);
    setToastReplyText("");
    setToastReplySent(false);
    setToastDragY(0);
    setActiveToast(next);
  }, [
    aboutOpen,
    activeFriendProfile,
    activeToast,
    editProfileOpen,
    friendsDirectoryOpen,
    notifOpen,
    openChat,
    privacyOpen,
    profileActionsOpen,
    selfPreviewOpen,
    settingsOpen,
    smartToastsEnabled,
    startChatOpen,
    studioModal.open,
    toastExiting,
    toastQueue,
  ]);

  const dismissActiveToast = useCallback(() => {
    if (!activeToast || toastExiting) return;
    setToastExiting(true);
    window.setTimeout(() => {
      setActiveToast(null);
      setToastExiting(false);
      setToastPaused(false);
      setToastReplyOpen(false);
      setToastReplyText("");
      setToastReplySent(false);
      setToastDragY(0);
    }, 220);
  }, [activeToast, toastExiting]);

  // Auto-dismiss current floating toast cleanly unless user is hovering, touching, or replying
  useEffect(() => {
    if (!activeToast || toastExiting || toastPaused || toastReplyOpen || toastReplySent) return;
    const timer = window.setTimeout(() => {
      dismissActiveToast();
    }, 4500);
    return () => clearTimeout(timer);
  }, [activeToast, dismissActiveToast, toastExiting, toastPaused, toastReplyOpen, toastReplySent]);

  const handleToastQuickReply = async () => {
    const cleaned = toastReplyText.trim();
    if (!cleaned || !activeToast || activeToast.action.type !== "chat" || toastReplySending) return;
    const targetChatId = activeToast.action.chatId;
    const targetNotifId = activeToast.id;

    setToastReplySending(true);
    try {
      const isLiveTarget =
        isSupabaseConfigured() && user?.id && liveChats.some((c) => c.id === targetChatId);
      if (isLiveTarget && user?.id) {
        await sendTextMessage(targetChatId, user.id, cleaned);
      } else {
        saveQuickReplyLocal(targetChatId, cleaned);
      }

      setNotifications((prev) =>
        prev.map((item) => (item.id === targetNotifId ? { ...item, read: true } : item)),
      );
      setToastReplyText("");
      setToastReplyOpen(false);
      setToastReplySent(true);
      window.setTimeout(() => {
        dismissActiveToast();
      }, 1100);
    } finally {
      setToastReplySending(false);
    }
  };

  useEffect(() => {
    void hydrateProfileMedia().then(setProfileMedia);
  }, []);

  useEffect(() => {
    const refreshLocalProfileData = () => {
      try {
        const saved = Number(window.localStorage.getItem(BEST_SCORE_KEY) || "0");
        setBestScore(Number.isFinite(saved) ? saved : 0);
        setLearningStats(getProfileLearningStats());
        setRoomPracticed({
          jp: loadRoomProgress("jp").practicedIds.length,
          en: loadRoomProgress("en").practicedIds.length,
          ar: loadRoomProgress("ar").practicedIds.length,
        });
        setPinnedQuotes(getPinnedQuoteObjects());
        setSavedQuotesCount(loadSavedQuoteIds().length);
        setTopFavorites(loadTopFavorites());
        setProfileMedia(loadProfileMedia());
      } catch {
        setBestScore(0);
      }
    };
    refreshLocalProfileData();
    window.addEventListener(OTK_PROFILE_SYNC_EVENT, refreshLocalProfileData);
    return () => window.removeEventListener(OTK_PROFILE_SYNC_EVENT, refreshLocalProfileData);
  }, [section]);

  const listStats = useMemo(() => {
    const counts: Record<TrackingStatus, number> = {
      watching: 0,
      planned: 0,
      completed: 0,
      dropped: 0,
    };
    trackingItems.forEach((it) => {
      counts[it.status]++;
    });
    return counts;
  }, [trackingItems]);

  const unreadNotifs = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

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
      ...INITIAL_CHATS.filter((s) => !liveChats.some((l) => l.id === s.id)).map((s) => ({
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
  }, [liveChats, openChat?.id, chatFlags]);

  const displayName =
    customDisplayName ||
    user?.user_metadata?.display_name ||
    user?.email?.split("@")[0] ||
    "عضو OTAKA";
  const sanitizedHandleSlug = normalizeHandleSlug(displayName);
  const accountHandle = user?.email
    ? `@${normalizeHandleSlug(user.email.split("@")[0])}`
    : `@${sanitizedHandleSlug}`;
  const profileShareUrl = getProfileShareUrl(accountHandle);
  const avatarInitial = displayName.trim()[0]?.toUpperCase() || "أ";
  const activeStatusMeta =
    SOCIAL_STATUS_OPTIONS.find((s) => s.id === socialStatus) ?? SOCIAL_STATUS_OPTIONS[0];

  // Smooth auto-cycling cover timer (respects prefers-reduced-motion)
  useEffect(() => {
    if (section !== "profile" || !isAutoCover || (!coverPrimary && !coverSecondary)) return;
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
  }, [section, isAutoCover, coverPrimary, coverSecondary]);

  // Hydrate Supabase community profiles when authenticated
  useEffect(() => {
    if (!isSupabaseConfigured() || !user?.id) {
      setLiveProfiles([]);
      return;
    }
    let active = true;
    listOtherProfiles(user.id)
      .then((rows) => {
        if (!active) return;
        const mapped: SocialUserProfile[] = rows.map((r, i) => {
          const palette = [
            "linear-gradient(135deg, #4ecdc4, #259e94)",
            "linear-gradient(135deg, #ff6b6b, #c0392b)",
            "linear-gradient(135deg, #a78bfa, #6d28d9)",
            "linear-gradient(135deg, #fbbf24, #d97706)",
          ];
          return {
            id: r.id,
            name: r.display_name || "عضو OTAKA",
            handle: `@${(r.display_name || "otaka").replace(/\s+/g, "_").toLowerCase()}`,
            title: "عضو في مجتمع OTAKA",
            avatar: r.avatar_url,
            color: palette[i % palette.length],
            online: Boolean(r.is_online),
            bio: "عضو نشط في غرف OTAKA والأنمي واللغات.",
            socialStatusLabel: r.is_online ? "متصل الآن" : "غير متصل",
            socialStatusColor: r.is_online ? "#22C55E" : "#94A3B8",
            languages: ["العربية", "اليابانية"],
            topAnime: DEFAULT_TOP_FAVORITES.anime,
            topCharacters: DEFAULT_TOP_FAVORITES.characters,
            friendsCount: 12,
            followersCount: 28,
            followingCount: 16,
            xp: 180,
            mutualFriends: 2,
          };
        });
        setLiveProfiles(mapped);
      })
      .catch(() => {
        /* ignore network errors */
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const communityMembers = useMemo(() => {
    const seen = new Set<string>();
    const merged: SocialUserProfile[] = [];
    for (const m of [...liveProfiles, ...SEEDED_COMMUNITY_MEMBERS]) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      merged.push(m);
    }
    return merged;
  }, [liveProfiles]);

  const socialStats = useMemo(() => countSocialStats(socialGraph), [socialGraph]);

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

  const setSection = useCallback((s: Section) => {
    setSectionState(s);
    try {
      window.localStorage.setItem(SECTION_KEY, s);
    } catch {
      /* ignore storage errors */
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const executeNotifAction = useCallback(
    (notif: SmartNotification) => {
      setNotifications((prev) =>
        prev.map((item) => (item.id === notif.id ? { ...item, read: true } : item)),
      );
      setNotifOpen(false);
      dismissActiveToast();

      const act: SmartNotifAction = notif.action;
      if (act.type === "chat") {
        setSection("messages");
        const foundLive = liveChats.find((l) => l.id === act.chatId);
        if (foundLive) {
          setOpenChat({
            id: foundLive.id,
            name: foundLive.name,
            avatar: foundLive.avatar,
            color: foundLive.color,
            isGroup: foundLive.isGroup,
            conversationId: foundLive.id,
            description: foundLive.description,
            joinPolicy: foundLive.joinPolicy,
            inviteCode: foundLive.inviteCode,
            isAdmin: foundLive.isAdmin,
          });
          return;
        }
        const seed = INITIAL_CHATS.find((c) => c.id === act.chatId);
        if (seed) {
          setOpenChat({
            id: seed.id,
            name: seed.name,
            avatar: seed.avatar,
            color: seed.color,
            isGroup: seed.isGroup,
            description: seed.description,
            joinPolicy: seed.joinPolicy,
            inviteCode: seed.inviteCode,
            isAdmin: seed.isAdmin,
          });
        }
      } else if (act.type === "anime") {
        setAnimeFocus({ tab: act.tab, filter: "all" });
        setSection("anime");
      } else if (act.type === "room") {
        void navigate({ to: "/room/$id", params: { id: act.roomId } });
      } else if (act.type === "profile") {
        setSection("profile");
      }
    },
    [dismissActiveToast, liveChats, navigate, setSection],
  );

  const togglePref = (pref: "toasts" | "sound" | "stars") => {
    if (pref === "toasts") {
      setSmartToastsEnabled((v) => {
        const next = !v;
        try {
          window.localStorage.setItem(PREF_TOASTS_KEY, String(next));
        } catch {
          /* ignore */
        }
        if (!next) {
          setToastQueue([]);
          setActiveToast(null);
        }
        return next;
      });
    } else {
      setSoundEnabled((v) => {
        const next = !v;
        try {
          window.localStorage.setItem(PREF_SOUND_KEY, String(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    }
  };

  const handleToggleMobilePush = async () => {
    setMobilePushHint(null);
    if (mobilePushEnabled) {
      savePushNotificationsEnabled(false);
      setMobilePushEnabled(false);
      return;
    }
    const status = await requestMobilePushPermission();
    if (status === "granted") {
      setMobilePushEnabled(true);
    } else if (status === "unsupported") {
      setMobilePushHint("المتصفح لا يدعم إشعارات النظام");
    } else {
      setMobilePushEnabled(false);
      setMobilePushHint("تم حظر الإشعارات من إعدادات المتصفح");
    }
  };

  const handleInstallFromSettings = async () => {
    setSettingsOpen(false);
    if (getDeferredInstallPrompt()) {
      const res = await triggerNativeInstall();
      if (res === "accepted") return;
    }
    setPwaGuideOpen(true);
  };

  const handleSaveProfileMedia = (next: ProfileMediaConfig) => {
    setProfileMedia(next);
    saveProfileMedia(next);
  };

  const openOwnerCoverLightbox = (preferredIndex = 0) => {
    const gallery: LightboxMediaItem[] = [];
    if (coverPrimary) {
      gallery.push({
        src: coverPrimary,
        alt: `صورة الغلاف — ${displayName}`,
        label: isDualCover || isAutoCover ? "الغلاف الأساسي" : "صورة الغلاف",
      });
    }
    if ((isDualCover || isAutoCover) && coverSecondary) {
      gallery.push({
        src: coverSecondary,
        alt: `الغلاف الثاني — ${displayName}`,
        label: "الغلاف الثانوي",
      });
    }
    if (gallery.length === 0) {
      setStudioModal({ open: true, mode: "cover" });
      return;
    }
    setLightbox({
      items: gallery,
      initialIndex: Math.max(0, Math.min(preferredIndex, gallery.length - 1)),
    });
  };

  const handleSaveTopFavorites = (next: TopFavoritesState) => {
    setTopFavorites(next);
    saveTopFavorites(next);
  };

  const handleCopyProfileField = async (token: "handle" | "link" | "title", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedToken(token);
      window.setTimeout(() => setCopiedToken(null), 1600);
    } catch {
      /* ignore clipboard unavailability */
    }
  };

  const updatePrivacyPrefs = useCallback((patch: Partial<PrivacyPreferences>) => {
    setPrivacyPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePrivacyPrefs(next);
      return next;
    });
  }, []);

  const handleSaveFullProfile = (payload: {
    displayName: string;
    bio: string;
    identity: ProfileIdentityDetails;
    socialStatus: SocialStatusId;
    privacyPatch: Partial<PrivacyPreferences>;
  }) => {
    const cleanedBio = payload.bio || DEFAULT_BIO;
    setBio(cleanedBio);
    try {
      window.localStorage.setItem(BIO_KEY, cleanedBio);
    } catch {
      /* ignore */
    }
    setCustomDisplayName(payload.displayName);
    saveCustomDisplayName(payload.displayName);
    setIdentity(payload.identity);
    saveProfileIdentity(payload.identity);
    setSocialStatus(payload.socialStatus);
    saveSocialStatus(payload.socialStatus);
    updatePrivacyPrefs(payload.privacyPatch);
  };

  const mutateSocialGraph = useCallback((updater: (prev: SocialGraphState) => SocialGraphState) => {
    setSocialGraph((prev) => {
      const next = updater(prev);
      saveSocialGraph(next);
      return next;
    });
  }, []);

  // Sending a friend request defaults to following the user as well
  const handleAddFriend = useCallback(
    (targetId: string) => {
      mutateSocialGraph((prev) => ({
        ...prev,
        [targetId]: {
          friendship: "pending_sent",
          following: true,
        },
      }));
    },
    [mutateSocialGraph],
  );

  const handleCancelFriendRequest = useCallback(
    (targetId: string) => {
      mutateSocialGraph((prev) => {
        const cur = getRelationship(prev, targetId);
        return {
          ...prev,
          [targetId]: {
            friendship: "none",
            following: cur.following,
          },
        };
      });
    },
    [mutateSocialGraph],
  );

  // Unfriending prompts user whether to also unfollow
  const handleUnfriend = useCallback(
    (targetId: string, alsoUnfollow: boolean) => {
      mutateSocialGraph((prev) => {
        const cur = getRelationship(prev, targetId);
        return {
          ...prev,
          [targetId]: {
            friendship: "none",
            following: alsoUnfollow ? false : cur.following,
          },
        };
      });
    },
    [mutateSocialGraph],
  );

  const handleToggleFollow = useCallback(
    (targetId: string) => {
      mutateSocialGraph((prev) => {
        const cur = getRelationship(prev, targetId);
        return {
          ...prev,
          [targetId]: {
            ...cur,
            following: !cur.following,
          },
        };
      });
    },
    [mutateSocialGraph],
  );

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
            avatar: member.avatar || member.name.trim()[0] || "أ",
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

      const seedMatch = INITIAL_CHATS.find((c) => !c.isGroup && c.name === member.name);
      setOpenChat({
        id: seedMatch?.id ?? `social-${member.id}`,
        name: member.name,
        avatar: member.avatar || member.name.trim()[0] || "أ",
        color: seedMatch?.color ?? member.color,
        online: member.online,
        isGroup: false,
      });
    },
    [liveChats, user?.id],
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
    public: { Icon: Globe, text: "عام" },
    friends: { Icon: Users, text: "الأصدقاء فقط" },
    hidden: { Icon: EyeOff, text: "مخفي" },
  };
  const ActivePresenceIcon = presenceLabel[privacyPrefs.locationPresenceVisibility].Icon;

  const profileCompleteness = useMemo(() => {
    const hasCustomTopFavs = JSON.stringify(topFavorites) !== JSON.stringify(DEFAULT_TOP_FAVORITES);
    return computeProfileCompleteness({
      hasAvatar: Boolean(avatarUrl),
      hasCover: Boolean(coverPrimary || coverSecondary),
      hasCustomBio: bio !== DEFAULT_BIO || Boolean(customDisplayName),
      hasPinnedQuote: pinnedQuotes.length > 0,
      hasTopFavorites: hasCustomTopFavs,
      hasTracking: trackingItems.length >= 1,
    });
  }, [
    avatarUrl,
    bio,
    coverPrimary,
    coverSecondary,
    customDisplayName,
    pinnedQuotes.length,
    topFavorites,
    trackingItems.length,
  ]);

  const profileAchievements = useMemo<
    Array<{
      id: string;
      Icon: LucideIcon;
      title: string;
      tier: "common" | "rare" | "legendary";
      unlocked: boolean;
      hint: string;
    }>
  >(() => {
    const hasCustomProfile = Boolean(
      avatarUrl || coverPrimary || coverSecondary || bio !== DEFAULT_BIO,
    );
    const totalTracked = trackingItems.length;
    return [
      {
        id: "b-identity",
        Icon: User,
        title: "هوية أوتاكو",
        tier: "common",
        unlocked: hasCustomProfile,
        hint: "خصّص صورتك أو نبذتك",
      },
      {
        id: "b-watcher",
        Icon: Tv,
        title: "متابع نشيط",
        tier: "common",
        unlocked: totalTracked >= 1,
        hint: "أضف عملاً لقائمتك",
      },
      {
        id: "b-quoter",
        Icon: MessageSquare,
        title: "راوي المقولات",
        tier: "common",
        unlocked: savedQuotesCount >= 1 || pinnedQuotes.length > 0,
        hint: "ثبّت أو احفظ مقولة",
      },
      {
        id: "b-critic",
        Icon: Medal,
        title: "ناقد متمرس",
        tier: "rare",
        unlocked: listStats.completed >= 3,
        hint: `${listStats.completed}/3 أعمال مكتملة`,
      },
      {
        id: "b-challenger",
        Icon: Zap,
        title: "بطل الساحة",
        tier: "rare",
        unlocked: bestScore >= 100,
        hint: `${Math.min(bestScore, 100)}/100 نقطة`,
      },
      {
        id: "b-linguist",
        Icon: Languages,
        title: "باحث اللغات",
        tier: "rare",
        unlocked: learningStats.practicedTotal >= 15 || learningStats.learningXp >= 60,
        hint: `${Math.min(learningStats.practicedTotal, 15)}/15 تمرين لغوي`,
      },
      {
        id: "b-sensei",
        Icon: Landmark,
        title: "سينسي أوتاكو",
        tier: "legendary",
        unlocked: bestScore >= 300 && listStats.completed >= 2,
        hint: "300+ نقطة وعملان مكتملان",
      },
      {
        id: "b-collector",
        Icon: Award,
        title: "جامع القوائم",
        tier: "legendary",
        unlocked: totalTracked >= 6,
        hint: `${Math.min(totalTracked, 6)}/6 أعمال محفوظة`,
      },
    ];
  }, [
    avatarUrl,
    bio,
    bestScore,
    coverPrimary,
    coverSecondary,
    learningStats.learningXp,
    learningStats.practicedTotal,
    listStats.completed,
    pinnedQuotes.length,
    savedQuotesCount,
    trackingItems.length,
  ]);

  const unlockedBadgesCount = profileAchievements.filter((b) => b.unlocked).length;

  const profileProgress = computeProfileProgress({
    watchingCount: listStats.watching,
    completedCount: listStats.completed,
    bestScore,
    learningXp: learningStats.learningXp,
    practicedTotal: learningStats.practicedTotal,
    unlockedBadgesCount,
    totalBadgesCount: profileAchievements.length,
  });
  const profileXp = profileProgress.totalXp;
  const otakuRankTitle = profileProgress.rankTitle;

  const handleRankAxisNavigate = (target: RankAxisTarget) => {
    if (target === "anime") {
      setAnimeFocus({ tab: "tracking", filter: "all" });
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
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-background text-foreground"
      >
        <Link to="/auth">تسجيل الدخول إلى OTAKA</Link>
      </div>
    );
  }
  if (!CONTENT_REVIEW_MODE && authLoading) return <div className="min-h-screen bg-background" />;

  const PROFILE_LIST_ROWS: {
    status: TrackingStatus;
    title: string;
    count: number;
    bg: string;
    Icon: typeof Play;
  }[] = [
    {
      status: "watching",
      title: "أشاهده الآن",
      count: listStats.watching,
      bg: "linear-gradient(135deg, #3498DB, #2980B9)",
      Icon: Play,
    },
    {
      status: "planned",
      title: "سأشاهده لاحقاً",
      count: listStats.planned,
      bg: "linear-gradient(135deg, #9B59B6, #8E44AD)",
      Icon: Bookmark,
    },
    {
      status: "completed",
      title: "تم الانتهاء",
      count: listStats.completed,
      bg: "linear-gradient(135deg, #27AE60, #2ECC71)",
      Icon: CheckCircle2,
    },
    {
      status: "dropped",
      title: "متوقف",
      count: listStats.dropped,
      bg: "linear-gradient(135deg, #64748B, #475569)",
      Icon: PauseCircle,
    },
  ];

  return (
    <div className="ogd-root" dir="rtl">
      <AppShellHeader
        activeSection={section}
        onSelectSection={setSection}
        rightSlot={
          <div className="ogd-smart-capsule" role="toolbar" aria-label="أدوات سريعة">
            <button
              type="button"
              className="ogd-capsule-btn ogd-theme-toggle"
              aria-label={
                theme === "dark" ? "التبديل إلى الوضع النهاري الدافئ" : "التبديل إلى الوضع الليلي"
              }
              title={theme === "dark" ? "الوضع النهاري الدافئ" : "الوضع الليلي"}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <span className="ogd-capsule-sep" aria-hidden="true" />

            <button
              type="button"
              className={`ogd-capsule-btn ${notifOpen ? "active" : ""}`}
              aria-label="الإشعارات"
              aria-expanded={notifOpen}
              onClick={() => {
                setSettingsOpen(false);
                setNotifOpen((v) => !v);
                if (activeToast) dismissActiveToast();
              }}
            >
              <Bell size={16} />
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
              aria-label="الإعدادات"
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

      {/* Compact Heads-Up Smart Floating Notification Pill + Quick Reply */}
      {activeToast &&
        !notifOpen &&
        !settingsOpen &&
        !aboutOpen &&
        !privacyOpen &&
        !editProfileOpen &&
        !profileActionsOpen &&
        !friendsDirectoryOpen &&
        !selfPreviewOpen &&
        !studioModal.open &&
        !activeFriendProfile &&
        !openChat && (
          <div
            className={`ogd-smart-toast ${toastExiting ? "exiting" : ""} ${toastPaused || toastReplyOpen || toastReplySent ? "paused" : ""}`}
            style={
              toastDragY < 0
                ? {
                    transform: `translateY(${toastDragY}px)`,
                    opacity: Math.max(0.25, 1 + toastDragY / 72),
                  }
                : undefined
            }
            role="status"
            aria-live="polite"
            onMouseEnter={() => setToastPaused(true)}
            onMouseLeave={() => {
              if (!toastReplyOpen && !toastReplySent) setToastPaused(false);
            }}
            onTouchStart={(e) => {
              toastTouchStartY.current = e.touches[0]?.clientY ?? null;
              setToastPaused(true);
            }}
            onTouchMove={(e) => {
              if (toastTouchStartY.current === null) return;
              const dy =
                (e.touches[0]?.clientY ?? toastTouchStartY.current) - toastTouchStartY.current;
              if (dy < 0) setToastDragY(Math.max(dy, -72));
            }}
            onTouchEnd={() => {
              if (toastDragY < -28) {
                dismissActiveToast();
              } else {
                setToastDragY(0);
                if (!toastReplyOpen && !toastReplySent) setToastPaused(false);
              }
              toastTouchStartY.current = null;
            }}
          >
            {(() => {
              const { Icon, tone } = getNotifMeta(activeToast.category);
              const canQuickReply = activeToast.action.type === "chat" && !toastReplySent;
              return (
                <>
                  <div className="ogd-toast-row">
                    <button
                      type="button"
                      className="ogd-toast-main"
                      onClick={() => executeNotifAction(activeToast)}
                    >
                      <span className={`ogd-toast-ico ${tone}`}>
                        <Icon size={15} />
                      </span>
                      <span className="ogd-toast-copy">
                        <span className="ogd-toast-title-line">
                          <strong>{activeToast.title}</strong>
                          {(activeToast.count ?? 1) > 1 && (
                            <span className="ogd-toast-count">×{activeToast.count}</span>
                          )}
                        </span>
                        <span>{activeToast.body}</span>
                      </span>
                    </button>

                    <div className="ogd-toast-actions">
                      {canQuickReply && (
                        <button
                          type="button"
                          className="ogd-toast-reply-btn"
                          onClick={() => {
                            setToastReplyOpen((v) => !v);
                            setToastPaused(true);
                            window.setTimeout(() => toastReplyInputRef.current?.focus(), 40);
                          }}
                        >
                          رد
                        </button>
                      )}
                      <button
                        type="button"
                        className="ogd-toast-close"
                        onClick={dismissActiveToast}
                        aria-label="إخفاء التنبيه"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>

                  {toastReplySent ? (
                    <div className="ogd-toast-sent-badge">
                      <Check size={14} />
                      <span>تم إرسال الرد وحفظه في المحادثة</span>
                    </div>
                  ) : (
                    toastReplyOpen &&
                    activeToast.action.type === "chat" && (
                      <form
                        className="ogd-toast-reply-form"
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleToastQuickReply();
                        }}
                      >
                        <input
                          ref={toastReplyInputRef}
                          type="text"
                          value={toastReplyText}
                          onChange={(e) => setToastReplyText(e.target.value)}
                          onFocus={() => setToastPaused(true)}
                          placeholder="اكتب رداً سريعاً..."
                          aria-label="الرد السريع على الرسالة"
                        />
                        <button
                          type="submit"
                          className="ogd-toast-reply-send"
                          disabled={!toastReplyText.trim() || toastReplySending}
                          aria-label="إرسال الرد"
                        >
                          <Send size={14} />
                        </button>
                      </form>
                    )
                  )}

                  <span className="ogd-toast-progress" aria-hidden="true" />
                </>
              );
            })()}
          </div>
        )}

      {/* Smart Notifications Hub */}
      <NotificationsHubSheet
        open={notifOpen}
        notifications={notifications}
        unreadCount={unreadNotifs}
        onClose={() => setNotifOpen(false)}
        onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
        onExecuteAction={executeNotifAction}
        onDismiss={(id) => setNotifications((prev) => prev.filter((item) => item.id !== id))}
      />

      {/* Grouped Settings Popover (No Duplicates, Functional Toggles) */}
      <SettingsMenuSheet
        open={settingsOpen}
        theme={theme}
        onSetTheme={setTheme}
        avatarUrl={avatarUrl}
        avatarInitial={avatarInitial}
        displayName={displayName}
        accountHandle={accountHandle}
        smartToastsEnabled={smartToastsEnabled}
        soundEnabled={soundEnabled}
        mobilePushEnabled={mobilePushEnabled}
        mobilePushHint={mobilePushHint}
        presenceText={presenceLabel[privacyPrefs.locationPresenceVisibility].text}
        isAuthenticated={Boolean(user)}
        onClose={() => setSettingsOpen(false)}
        onOpenProfile={() => setSection("profile")}
        onTogglePref={togglePref}
        onToggleMobilePush={() => void handleToggleMobilePush()}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onInstallApp={() => void handleInstallFromSettings()}
        onOpenAbout={() => setAboutOpen(true)}
        onSignOut={() => void handleSignOut()}
        onGoToAuth={() => void navigate({ to: "/auth" })}
      />

      {/* Pro Privacy & Visibility Settings View */}
      <PrivacySettingsSheet
        open={privacyOpen}
        privacyPrefs={privacyPrefs}
        onUpdate={updatePrivacyPrefs}
        onClose={() => setPrivacyOpen(false)}
        onBackToSettings={() => {
          setPrivacyOpen(false);
          setSettingsOpen(true);
        }}
      />

      {/* Pro About OTAKA View */}
      <AboutOtakaSheet
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onBackToSettings={() => {
          setAboutOpen(false);
          setSettingsOpen(true);
        }}
        onOpenPrivacy={() => {
          setAboutOpen(false);
          setPrivacyOpen(true);
        }}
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
          <section className="ogd-square-section" aria-label="ساحة OTAKA">
            <div className="ogd-section-header ogd-animate-in">
              <h2>
                <ArenaSectionIcon active size={22} /> ساحة OTAKA
              </h2>
              <span className="ogd-section-meta">5 غرف تعليمية وتفاعلية</span>
            </div>

            <div className="ogd-bento-grid">
              <Link
                to="/room/$id"
                params={{ id: "jp" }}
                className="ogd-bento-card ogd-bento-jp ogd-animate-in"
              >
                <div className="ogd-bento-head">
                  <span className="ogd-bento-glyph" aria-hidden="true">
                    あ
                  </span>
                  <span className="ogd-bento-kicker">اليابانية</span>
                </div>
                <div className="ogd-bento-body">
                  <h3 className="ogd-card-title">تعلم اليابانية</h3>
                  <p className="ogd-card-desc">الأحرف، القواعد، والألعاب التفاعلية اليومية</p>
                </div>
                <div className="ogd-bento-foot">
                  <span className="ogd-bento-live tabular-nums">
                    {roomPracticed.jp > 0 ? `${roomPracticed.jp} عنصر متدرب` : "مستوى JLPT N5"}
                  </span>
                  <span className="ogd-bento-enter">
                    <span>دخول الغرفة</span>
                    <ChevronLeft size={14} aria-hidden="true" />
                  </span>
                </div>
              </Link>

              <Link
                to="/room/$id"
                params={{ id: "welcome" }}
                className="ogd-bento-card ogd-bento-welcome ogd-animate-in ogd-delay-1"
              >
                <div className="ogd-bento-head">
                  <span className="ogd-bento-glyph" aria-hidden="true">
                    <ArenaSectionIcon active size={20} />
                  </span>
                  <span className="ogd-bento-kicker">البداية</span>
                </div>
                <div className="ogd-bento-body">
                  <h3 className="ogd-card-title">استقبال الجدد</h3>
                  <p className="ogd-card-desc">دليل الترحيب وتحديد المسار المناسب</p>
                </div>
                <div className="ogd-bento-foot">
                  <span className="ogd-bento-live tabular-nums">
                    {communityMembers.filter((m) => m.online).length} متصلون
                  </span>
                  <span className="ogd-bento-enter">
                    <span>الترحيب</span>
                    <ChevronLeft size={14} aria-hidden="true" />
                  </span>
                </div>
              </Link>

              <Link
                to="/room/$id"
                params={{ id: "en" }}
                className="ogd-bento-card ogd-bento-en ogd-animate-in ogd-delay-2"
              >
                <div className="ogd-bento-head">
                  <span className="ogd-bento-glyph" aria-hidden="true">
                    En
                  </span>
                  <span className="ogd-bento-kicker">الإنجليزية</span>
                </div>
                <div className="ogd-bento-body">
                  <h3 className="ogd-card-title">تعلم الإنجليزية</h3>
                  <p className="ogd-card-desc">مفردات الأنمي والحوار اليومي</p>
                </div>
                <div className="ogd-bento-foot">
                  <span className="ogd-bento-live tabular-nums">
                    {roomPracticed.en > 0 ? `${roomPracticed.en} متدرب` : "CEFR A1-A2"}
                  </span>
                  <span className="ogd-bento-enter">
                    <span>دخول</span>
                    <ChevronLeft size={14} aria-hidden="true" />
                  </span>
                </div>
              </Link>

              <Link
                to="/room/$id"
                params={{ id: "ar" }}
                className="ogd-bento-card ogd-bento-ar ogd-animate-in ogd-delay-3"
              >
                <div className="ogd-bento-head">
                  <span className="ogd-bento-glyph" aria-hidden="true">
                    ع
                  </span>
                  <span className="ogd-bento-kicker">العربية</span>
                </div>
                <div className="ogd-bento-body">
                  <h3 className="ogd-card-title">العربية الفصحى</h3>
                  <p className="ogd-card-desc">قواعد النحو والبلاغة التطبيقية</p>
                </div>
                <div className="ogd-bento-foot">
                  <span className="ogd-bento-live tabular-nums">
                    {roomPracticed.ar > 0 ? `${roomPracticed.ar} متدرب` : "نحو وبلاغة"}
                  </span>
                  <span className="ogd-bento-enter">
                    <span>دخول</span>
                    <ChevronLeft size={14} aria-hidden="true" />
                  </span>
                </div>
              </Link>

              <Link
                to="/room/$id"
                params={{ id: "drawing" }}
                className="ogd-bento-card ogd-bento-drawing ogd-animate-in ogd-delay-4"
              >
                <div className="ogd-bento-head">
                  <span className="ogd-bento-glyph" aria-hidden="true">
                    <Palette size={20} />
                  </span>
                  <span className="ogd-bento-kicker">الرسم</span>
                </div>
                <div className="ogd-bento-body">
                  <h3 className="ogd-card-title">تعلم الرسم</h3>
                  <p className="ogd-card-desc">دروس الأنمي والتحديات الأسبوعية</p>
                </div>
                <div className="ogd-bento-foot">
                  <span className="ogd-bento-live">لوحة تفاعلية</span>
                  <span className="ogd-bento-enter">
                    <span>دخول الاستوديو</span>
                    <ChevronLeft size={14} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </div>
          </section>
        )}

        {section === "games" && (
          <div>
            <div className="ogd-section-header ogd-animate-in">
              <h2>
                <Gamepad2 size={22} /> الألعاب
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
            />
          </Suspense>
        )}

        {section === "profile" && (
          <div className="ogd-profile-layout">
            <div className="ogd-profile-aside">
              <div className="ogd-profile-title-row ogd-animate-in">
                <h2 className="ogd-profile-page-title">الملف الشخصي</h2>

                {/* Refined Presence & Privacy Trigger -> Opens Full-Screen Sheet */}
                <button
                  type="button"
                  className="ogd-privacy-capsule"
                  data-visibility={privacyPrefs.locationPresenceVisibility}
                  onClick={() => setPrivacyOpen(true)}
                  aria-label="إظهار التواجد والخصوصية"
                >
                  <ActivePresenceIcon size={13} />
                  <span>
                    التواجد: {presenceLabel[privacyPrefs.locationPresenceVisibility].text}
                  </span>
                  <ChevronDown size={12} className="ogd-privacy-chev" aria-hidden="true" />
                </button>
              </div>

              {/* Facebook-Standard Cover Hero Card + Ring Avatar + Quick Note */}
              <div className="ogd-profile-header ogd-animate-in">
                <div className="ogd-cover-wrap">
                  <div
                    className={`ogd-profile-banner ${
                      isDualCover ? "is-dual" : isAutoCover ? "is-auto" : "is-single"
                    }`}
                    onClick={() => {
                      if (isAutoCover) {
                        const idx = autoCoverSlide === 1 && coverSecondary ? 1 : 0;
                        openOwnerCoverLightbox(coverPrimary ? idx : 0);
                      } else {
                        openOwnerCoverLightbox(0);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label="صورة الغلاف الشخصي"
                  >
                    {isAutoCover ? (
                      <>
                        <div
                          className={`ogd-banner-pane ogd-auto-layer ${
                            autoCoverSlide === 0 || !coverSecondary ? "visible" : ""
                          }`}
                          style={
                            coverPrimary ? { backgroundImage: `url(${coverPrimary})` } : undefined
                          }
                        />
                        <div
                          className={`ogd-banner-pane ogd-banner-pane--secondary ogd-auto-layer ${
                            autoCoverSlide === 1 && coverSecondary ? "visible" : ""
                          }`}
                          style={
                            coverSecondary
                              ? { backgroundImage: `url(${coverSecondary})` }
                              : undefined
                          }
                        />
                      </>
                    ) : (
                      <>
                        <div
                          className="ogd-banner-pane"
                          style={
                            coverPrimary ? { backgroundImage: `url(${coverPrimary})` } : undefined
                          }
                        />
                        {isDualCover && (
                          <>
                            <span className="ogd-banner-divider" aria-hidden="true" />
                            <div
                              className="ogd-banner-pane ogd-banner-pane--secondary"
                              style={
                                coverSecondary
                                  ? { backgroundImage: `url(${coverSecondary})` }
                                  : undefined
                              }
                              onClick={(e) => {
                                if (!coverSecondary) return;
                                e.stopPropagation();
                                openOwnerCoverLightbox(coverPrimary ? 1 : 0);
                              }}
                            />
                          </>
                        )}
                      </>
                    )}
                  </div>

                  {/* Independent Top-Layer Camera Button */}
                  <button
                    type="button"
                    className="ogd-cover-cam-circle"
                    onClick={() => setStudioModal({ open: true, mode: "cover" })}
                    aria-label="تغيير صورة الغلاف"
                    title="تغيير صورة الغلاف"
                  >
                    <Camera size={13} />
                  </button>
                </div>

                {/* Overlapping Avatar with SVG Completeness Progress Ring */}
                <div className="ogd-profile-hero-body">
                  <div className="ogd-avatar-ring-wrap">
                    <svg className="ogd-avatar-ring-svg" viewBox="0 0 130 130" aria-hidden="true">
                      <circle
                        className="ogd-avatar-ring-track"
                        cx="65"
                        cy="65"
                        r="61"
                        fill="none"
                        strokeWidth="4"
                      />
                      <circle
                        className="ogd-avatar-ring-fill"
                        cx="65"
                        cy="65"
                        r="61"
                        fill="none"
                        strokeWidth="4"
                        strokeDasharray={2 * Math.PI * 61}
                        strokeDashoffset={
                          2 * Math.PI * 61 * (1 - profileCompleteness.percent / 100)
                        }
                        strokeLinecap="round"
                      />
                    </svg>

                    <div
                      className="ogd-avatar-large"
                      style={
                        avatarUrl
                          ? {
                              backgroundImage: `url(${avatarUrl})`,
                              backgroundSize: "cover",
                              backgroundPosition: "center",
                              color: "transparent",
                            }
                          : undefined
                      }
                      onClick={() => {
                        if (avatarUrl) {
                          setLightbox({
                            items: [
                              {
                                src: avatarUrl,
                                alt: `الصورة الشخصية — ${displayName}`,
                                label: "الصورة الشخصية",
                              },
                            ],
                            initialIndex: 0,
                          });
                        } else {
                          setStudioModal({ open: true, mode: "avatar" });
                        }
                      }}
                    >
                      {!avatarUrl && avatarInitial}
                    </div>

                    <button
                      type="button"
                      className="ogd-avatar-cam-btn"
                      onClick={() => setStudioModal({ open: true, mode: "avatar" })}
                      aria-label="تغيير الصورة الشخصية"
                    >
                      <Camera size={13} />
                    </button>
                  </div>

                  <div className="ogd-profile-name">{displayName}</div>

                  {identity.title && (
                    <div className="ogd-profile-custom-title">
                      <span>{identity.title}</span>
                      <button
                        type="button"
                        className="ogd-copy-inline-btn"
                        onClick={() => void handleCopyProfileField("title", identity.title)}
                        aria-label="نسخ اللقب"
                      >
                        {copiedToken === "title" ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                    </div>
                  )}

                  <div className="ogd-profile-handle">
                    <span
                      className="ogd-status-dot"
                      style={{
                        background: activeStatusMeta.color,
                        boxShadow: `0 0 8px ${activeStatusMeta.color}`,
                      }}
                      aria-hidden="true"
                    />
                    <span>{activeStatusMeta.label}</span>
                    <span>·</span>
                    <span dir="ltr">{accountHandle}</span>
                    <button
                      type="button"
                      className="ogd-copy-inline-btn"
                      onClick={() => void handleCopyProfileField("handle", accountHandle)}
                      aria-label="نسخ اسم المستخدم"
                    >
                      {copiedToken === "handle" ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                  </div>

                  {/* Facebook-Style Interactive Social Capsule Bar */}
                  <div className="ogd-social-capsule-bar tabular-nums">
                    <button
                      type="button"
                      className="ogd-social-cap-item"
                      onClick={() => setProfileTab("friends")}
                    >
                      <strong>{socialStats.friends}</strong> صديق
                    </button>
                    <span className="ogd-cap-dot" aria-hidden="true">
                      ·
                    </span>
                    <button
                      type="button"
                      className="ogd-social-cap-item"
                      onClick={() => setFriendsDirectoryOpen(true)}
                    >
                      <strong>{socialStats.followers}</strong> متابِع
                    </button>
                    <span className="ogd-cap-dot" aria-hidden="true">
                      ·
                    </span>
                    <button
                      type="button"
                      className="ogd-social-cap-item"
                      onClick={() => setFriendsDirectoryOpen(true)}
                    >
                      <strong>{socialStats.following}</strong> يتابعه
                    </button>
                    <span className="ogd-cap-dot" aria-hidden="true">
                      ·
                    </span>
                    <span className="ogd-social-cap-xp">{profileXp} XP</span>
                  </div>

                  {/* Facebook-Style Owner Primary Actions */}
                  <div className="ogd-fb-cta-row">
                    <button
                      type="button"
                      className="ogd-fb-cta-primary"
                      onClick={() => setEditProfileOpen(true)}
                    >
                      <Edit3 size={15} />
                      <span>تعديل الملف الشخصي</span>
                    </button>
                    <button
                      type="button"
                      className="ogd-fb-cta-secondary"
                      onClick={() => setSelfPreviewOpen(true)}
                      aria-label="معاينة الملف الشخصي كزائر"
                      title="معاينة كزائر"
                    >
                      <ScanEye size={16} />
                      <span>معاينة</span>
                    </button>
                    <button
                      type="button"
                      className="ogd-fb-cta-more"
                      onClick={() => setProfileActionsOpen(true)}
                      aria-label="خيارات إضافية للملف"
                      title="خيارات الملف الشخصي"
                    >
                      <Settings size={17} strokeWidth={2.1} />
                    </button>
                  </div>

                  <div className="ogd-bio-box">
                    <p>{bio}</p>
                  </div>
                </div>
              </div>

              {/* Upgraded Multi-Axis Otaku Level & Rank Progress Card */}
              <div className="ogd-level-progress-card ogd-animate-in ogd-delay-1">
                <div className="ogd-level-top">
                  <div>
                    <span className="ogd-level-kicker">مستوى التقدم والرتبة</span>
                    <strong className="ogd-level-rank">{otakuRankTitle}</strong>
                  </div>
                  <span className="ogd-level-xp-readout tabular-nums">{profileXp} XP</span>
                </div>

                <div className="ogd-level-bar-wrap">
                  <div className="ogd-level-bar-track" aria-hidden="true">
                    <div
                      className="ogd-level-bar-fill"
                      style={{ width: `${profileProgress.progressPct}%` }}
                    />
                  </div>
                  <div className="ogd-level-bar-meta tabular-nums">
                    <span>
                      {profileProgress.isMaxTier
                        ? "أعلى رتبة متاحة"
                        : `الرتبة التالية: ${profileProgress.nextRankTitle} (${profileProgress.nextRankTarget} XP)`}
                    </span>
                    <span>
                      {profileProgress.isMaxTier
                        ? "100%"
                        : `متبقي ${profileProgress.xpRemaining} XP · ${profileProgress.progressPct}%`}
                    </span>
                  </div>
                </div>

                <div className="ogd-level-axes">
                  {profileProgress.axes.map((axis) => {
                    const AxisIcon =
                      axis.id === "anime"
                        ? Tv
                        : axis.id === "games"
                          ? Zap
                          : axis.id === "room"
                            ? Languages
                            : Award;
                    return (
                      <button
                        key={axis.id}
                        type="button"
                        className="ogd-level-axis-btn"
                        onClick={() => handleRankAxisNavigate(axis.id)}
                      >
                        <div className="ogd-level-axis-head">
                          <span className="ogd-level-axis-label">
                            <AxisIcon size={14} />
                            <span>{axis.label}</span>
                          </span>
                          <strong className="ogd-level-axis-xp tabular-nums">
                            +{axis.xpEarned} XP
                          </strong>
                        </div>
                        <small className="ogd-level-axis-sub tabular-nums">{axis.summary}</small>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="ogd-level-next-cta"
                  onClick={() => handleRankAxisNavigate(profileProgress.nextAction.target)}
                >
                  <span>{profileProgress.nextAction.label}</span>
                  <ChevronLeft size={15} />
                </button>
              </div>
            </div>

            <div className="ogd-profile-body">
              {/* Facebook-Style Profile Sub-Tabs */}
              <div className="ogd-fb-tabs" role="tablist" aria-label="أقسام الملف الشخصي">
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileTab === "overview"}
                  className={`ogd-fb-tab ${profileTab === "overview" ? "active" : ""}`}
                  onClick={() => setProfileTab("overview")}
                >
                  نظرة عامة
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileTab === "friends"}
                  className={`ogd-fb-tab ${profileTab === "friends" ? "active" : ""}`}
                  onClick={() => setProfileTab("friends")}
                >
                  الأصدقاء ({socialStats.friends})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileTab === "badges"}
                  className={`ogd-fb-tab ${profileTab === "badges" ? "active" : ""}`}
                  onClick={() => setProfileTab("badges")}
                >
                  الأنمي والشارات
                </button>
              </div>

              {profileTab === "overview" && (
                <>
                  {/* Facebook-Standard Personal Details Card (Edited from Edit Profile) */}
                  <div className="ogd-details-card ogd-animate-in">
                    <div className="ogd-details-head">
                      <h3>التفاصيل الشخصية</h3>
                    </div>

                    <div className="ogd-details-list">
                      <div className="ogd-details-row">
                        <span className="ogd-details-ico">
                          <Award size={16} />
                        </span>
                        <div className="ogd-details-row-copy">
                          <span className="ogd-details-row-label">الرتبة</span>
                          <strong className="ogd-details-row-value">
                            {otakuRankTitle} · <span className="tabular-nums">{profileXp} XP</span>
                          </strong>
                        </div>
                      </div>
                      {identity.title &&
                        (() => {
                          const titleTags = parseProfileTags(identity.title);
                          return (
                            <div className="ogd-details-row">
                              <span className="ogd-details-ico">
                                <Briefcase size={16} />
                              </span>
                              <div className="ogd-details-row-copy">
                                <span className="ogd-details-row-label">اللقب والتخصص</span>
                                {titleTags.length > 1 ? (
                                  <div className="ogd-detail-tags">
                                    {titleTags.map((tag) => (
                                      <span key={`title-${tag}`} className="ogd-detail-tag">
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <strong className="ogd-details-row-value">
                                    {identity.title}
                                  </strong>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      <div className="ogd-details-row">
                        <span className="ogd-details-ico">
                          <Heart size={16} />
                        </span>
                        <div className="ogd-details-row-copy">
                          <span className="ogd-details-row-label">الحالة الاجتماعية</span>
                          <strong className="ogd-details-row-value">
                            {activeStatusMeta.label}
                          </strong>
                        </div>
                      </div>
                      <div className="ogd-details-row">
                        <span className="ogd-details-ico">
                          <Languages size={16} />
                        </span>
                        <div className="ogd-details-row-copy">
                          <span className="ogd-details-row-label">اللغات</span>
                          {(() => {
                            const langTags = parseProfileTags(identity.languages);
                            return langTags.length > 0 ? (
                              <div className="ogd-detail-tags">
                                {langTags.map((tag) => (
                                  <span key={`lang-${tag}`} className="ogd-detail-tag">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <strong className="ogd-details-row-value">العربية</strong>
                            );
                          })()}
                        </div>
                      </div>
                      <div className="ogd-details-row">
                        <span className="ogd-details-ico">
                          <Sparkles size={16} />
                        </span>
                        <div className="ogd-details-row-copy">
                          <span className="ogd-details-row-label">الاهتمامات</span>
                          {(() => {
                            const interestTags = parseProfileTags(identity.interests);
                            return interestTags.length > 0 ? (
                              <div className="ogd-detail-tags">
                                {interestTags.map((tag) => (
                                  <span key={`int-${tag}`} className="ogd-detail-tag">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <strong className="ogd-details-row-value">
                                {identity.interests}
                              </strong>
                            );
                          })()}
                        </div>
                      </div>
                      {identity.city &&
                        (() => {
                          const cityTags = parseProfileTags(identity.city);
                          return (
                            <div className="ogd-details-row">
                              <span className="ogd-details-ico">
                                <MapPin size={16} />
                              </span>
                              <div className="ogd-details-row-copy">
                                <span className="ogd-details-row-label">المدينة / النادي</span>
                                {cityTags.length > 1 ? (
                                  <div className="ogd-detail-tags">
                                    {cityTags.map((tag) => (
                                      <span key={`city-${tag}`} className="ogd-detail-tag">
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <strong className="ogd-details-row-value">{identity.city}</strong>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      <div className="ogd-details-row">
                        <span className="ogd-details-ico">
                          <Link2 size={16} />
                        </span>
                        <div className="ogd-details-row-copy">
                          <span className="ogd-details-row-label">رابط الملف الشخصي</span>
                          <Link
                            to="/u/$handle"
                            params={{ handle: normalizeHandleSlug(accountHandle) }}
                            className="ogd-details-link-text ogd-details-link-anchor"
                            dir="ltr"
                          >
                            {profileShareUrl}
                          </Link>
                        </div>
                        <Link
                          to="/u/$handle"
                          params={{ handle: normalizeHandleSlug(accountHandle) }}
                          className="ogd-copy-inline-btn"
                          aria-label="فتح الصفحة العامة"
                          title="فتح الصفحة العامة"
                        >
                          <ExternalLink size={13} />
                        </Link>
                        <button
                          type="button"
                          className="ogd-copy-inline-btn"
                          onClick={() => void handleCopyProfileField("link", profileShareUrl)}
                          aria-label="نسخ رابط الملف"
                        >
                          {copiedToken === "link" ? <Check size={13} /> : <Copy size={13} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <TopFavoritesShowcase
                    favorites={topFavorites}
                    pinnedQuotes={pinnedQuotes}
                    learningStats={learningStats}
                    onSaveFavorites={handleSaveTopFavorites}
                    onOpenQuotesTab={() => {
                      setAnimeFocus({ tab: "quotes", filter: "all" });
                      setSection("anime");
                    }}
                  />
                </>
              )}

              {profileTab === "friends" && (
                <div className="ogd-friends-section ogd-animate-in">
                  <div className="ogd-details-head">
                    <h3>
                      <Users size={18} color="var(--otk-accent, #4ecdc4)" /> الأصدقاء وأعضاء المجتمع
                    </h3>
                    <button
                      type="button"
                      className="ogd-details-see-all"
                      onClick={() => setFriendsDirectoryOpen(true)}
                    >
                      عرض الكل
                    </button>
                  </div>

                  <div className="ogd-fb-friends-grid">
                    {communityMembers.map((member) => {
                      const rel = getRelationship(socialGraph, member.id);
                      const initial = member.name.trim()[0]?.toUpperCase() || "أ";
                      return (
                        <button
                          key={member.id}
                          type="button"
                          className="ogd-friend-tile"
                          onClick={() => setActiveFriendProfile(member)}
                        >
                          <div className="ogd-friend-tile-av-wrap">
                            <div
                              className="ogd-friend-tile-av"
                              style={
                                member.avatar
                                  ? {
                                      backgroundImage: `url(${member.avatar})`,
                                      color: "transparent",
                                    }
                                  : { background: member.color }
                              }
                            >
                              {!member.avatar && initial}
                            </div>
                            {member.online && <span className="ogd-friend-online-dot" />}
                          </div>
                          <div className="ogd-friend-tile-copy">
                            <strong className="ogd-friend-tile-name">{member.name}</strong>
                            <small className="ogd-friend-tile-sub">
                              {rel.friendship === "friends"
                                ? "صديق"
                                : rel.friendship === "pending_sent"
                                  ? "تم إرسال الطلب"
                                  : member.mutualFriends > 0
                                    ? `${member.mutualFriends} أصدقاء مشتركين`
                                    : member.title}
                            </small>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {profileTab === "badges" && (
                <>
                  <div className="ogd-badges-section ogd-animate-in">
                    <h3>
                      <Award size={18} color="var(--otk-gold, #fbbf24)" /> الأوسمة والإنجازات
                      <span className="ogd-badges-summary tabular-nums">
                        {unlockedBadgesCount} مكتسب
                      </span>
                    </h3>
                    <div className="ogd-badges-grid">
                      {profileAchievements.map((b) => {
                        const BadgeIcon = b.Icon;
                        return (
                          <div
                            key={b.id}
                            className={`ogd-badge-item ${b.tier} ${b.unlocked ? "unlocked" : "locked"}`}
                            title={b.hint}
                          >
                            <span className="ogd-badge-ico" aria-hidden="true">
                              <BadgeIcon size={20} strokeWidth={2} />
                            </span>
                            <strong>{b.title}</strong>
                            <small>{b.unlocked ? "مكتسب" : b.hint}</small>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="ogd-lists-section ogd-animate-in ogd-delay-1">
                    <h3>
                      <List size={18} color="var(--otk-coral, #ff6b6b)" /> قوائم المتابعة
                    </h3>
                    <div className="ogd-lists-group">
                      {PROFILE_LIST_ROWS.map((row) => {
                        const RowIcon = row.Icon;
                        return (
                          <button
                            key={row.status}
                            type="button"
                            className="ogd-list-row"
                            onClick={() => {
                              setAnimeFocus({ tab: "tracking", filter: row.status });
                              setSection("anime");
                            }}
                          >
                            <div className="ogd-list-icon" style={{ background: row.bg }}>
                              <RowIcon size={18} color="#fff" />
                            </div>
                            <div className="ogd-list-info">
                              <div className="ogd-list-title">{row.title}</div>
                              <div className="ogd-list-count tabular-nums">{row.count} عمل</div>
                            </div>
                            <div className="ogd-list-arrow">
                              <ChevronLeft size={16} />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <Suspense fallback={null}>
                    <ReferralMatrix invited={0} />
                  </Suspense>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <AppShellBottomNav activeSection={section} onSelectSection={setSection} />

      <Suspense fallback={null}>
        {lightbox && (
          <MediaLightbox
            src={lightbox.items[0]?.src ?? null}
            items={lightbox.items}
            initialIndex={lightbox.initialIndex}
            onClose={() => setLightbox(null)}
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
            onClose={() => setStudioModal((cur) => ({ ...cur, open: false }))}
            onSave={handleSaveProfileMedia}
            onInspectImage={(src) => {
              setStudioModal((cur) => ({ ...cur, open: false }));
              setLightbox({
                items: [{ src, alt: displayName, label: "الصورة الشخصية" }],
                initialIndex: 0,
              });
            }}
          />
        )}

        {editProfileOpen && (
          <EditProfileModal
            open={editProfileOpen}
            displayName={customDisplayName || displayName}
            bio={bio}
            identity={identity}
            socialStatus={socialStatus}
            privacyPrefs={privacyPrefs}
            onClose={() => setEditProfileOpen(false)}
            onSave={handleSaveFullProfile}
          />
        )}

        {(selfPreviewOpen || activeFriendProfile) && (
          <FriendProfileSheet
            profile={
              selfPreviewOpen
                ? {
                    id: "self",
                    name: displayName,
                    handle: accountHandle,
                    title: identity.title,
                    avatar: avatarUrl,
                    color: "linear-gradient(135deg, #4ecdc4, #259e94)",
                    online: privacyPrefs.showOnlineStatus,
                    bio,
                    interests: identity.interests,
                    city: identity.city,
                    rankTitle: otakuRankTitle,
                    socialStatusLabel: activeStatusMeta.label,
                    socialStatusColor: activeStatusMeta.color,
                    languages: identity.languages
                      .split("·")
                      .map((s) => s.trim())
                      .filter(Boolean),
                    topAnime: topFavorites.anime,
                    topCharacters: topFavorites.characters,
                    friendsCount: socialStats.friends,
                    followersCount: socialStats.followers,
                    followingCount: socialStats.following,
                    xp: profileXp,
                    mutualFriends: 0,
                    coverPrimary,
                    coverSecondary,
                    coverMode: isAutoCover ? "auto" : isDualCover ? "dual" : "single",
                    privacy: {
                      locationPresenceVisibility: privacyPrefs.locationPresenceVisibility,
                      profilePhotosVisibility: privacyPrefs.profilePhotosVisibility,
                      showOnlineStatus: privacyPrefs.showOnlineStatus,
                      allowMessagesFrom: privacyPrefs.allowMessagesFrom,
                    },
                    pinnedQuotes,
                    badgesSummary: {
                      unlocked: unlockedBadgesCount,
                      total: profileAchievements.length,
                    },
                    listSummary: {
                      watching: listStats.watching,
                      planned: listStats.planned,
                      completed: listStats.completed,
                    },
                  }
                : activeFriendProfile
            }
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
              setSelfPreviewOpen(false);
              setPrivacyOpen(true);
            }}
            onClose={() => {
              setSelfPreviewOpen(false);
              setActiveFriendProfile(null);
            }}
            onAddFriend={handleAddFriend}
            onCancelRequest={handleCancelFriendRequest}
            onUnfriend={handleUnfriend}
            onToggleFollow={handleToggleFollow}
            onMessage={(member) => {
              void handleMessageSocialUser(member);
            }}
          />
        )}
      </Suspense>

      {/* Full-Screen Owner Profile Quick Actions Sheet */}
      <ProfileActionsSheet
        open={profileActionsOpen}
        presenceText={presenceLabel[privacyPrefs.locationPresenceVisibility].text}
        allowMessagesFrom={privacyPrefs.allowMessagesFrom}
        profileShareUrl={profileShareUrl}
        copiedToken={copiedToken}
        onClose={() => setProfileActionsOpen(false)}
        onEditProfile={() => setEditProfileOpen(true)}
        onOpenCoverStudio={() => setStudioModal({ open: true, mode: "cover" })}
        onOpenAvatarStudio={() => setStudioModal({ open: true, mode: "avatar" })}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onCopyProfileLink={() => void handleCopyProfileField("link", profileShareUrl)}
      />

      {/* Full-Screen Friends & Community Directory */}
      <FriendsDirectorySheet
        open={friendsDirectoryOpen}
        members={communityMembers}
        socialGraph={socialGraph}
        onClose={() => setFriendsDirectoryOpen(false)}
        onSelectMember={(member) => setActiveFriendProfile(member)}
        onAddFriend={handleAddFriend}
        onCancelRequest={handleCancelFriendRequest}
        onMessageMember={(member) => void handleMessageSocialUser(member)}
      />

      <Suspense fallback={null}>
        {openChat && (
          <ChatConversation
            chat={openChat}
            userId={user?.id ?? null}
            isPinned={chatFlags[openChat.id]?.pinned ?? !!openChat.isPinned}
            forwardTargets={forwardTargets}
            onClose={() => setOpenChat(null)}
            onTogglePin={() => {
              const nextPinned = !(chatFlags[openChat.id]?.pinned ?? !!openChat.isPinned);
              updateFlag(openChat.id, { pinned: nextPinned });
              setOpenChat({ ...openChat, isPinned: nextPinned });
              if (openChat.conversationId && user?.id) {
                updateParticipantFlags(openChat.conversationId, user.id, {
                  is_pinned: nextPinned,
                }).catch(() => {
                  /* ignore sync error */
                });
              }
            }}
            onToggleMute={() => {
              const nextMuted = !(chatFlags[openChat.id]?.muted ?? !!openChat.muted);
              updateFlag(openChat.id, { muted: nextMuted });
              setOpenChat({ ...openChat, muted: nextMuted });
              if (openChat.conversationId && user?.id) {
                updateParticipantFlags(openChat.conversationId, user.id, {
                  is_muted: nextMuted,
                }).catch(() => {
                  /* ignore sync error */
                });
              }
            }}
            onBlock={() => {
              updateFlag(openChat.id, { blocked: true, archived: true });
              if (openChat.conversationId && user?.id) {
                updateParticipantFlags(openChat.conversationId, user.id, {
                  is_archived: true,
                }).catch(() => {
                  /* ignore sync error */
                });
              }
              setOpenChat(null);
            }}
          />
        )}

        {startChatOpen && (
          <StartChatModal
            myId={user?.id ?? null}
            onClose={() => setStartChatOpen(false)}
            onStarted={(started) => {
              setStartChatOpen(false);
              setOpenChat(started);
            }}
            onOpenExisting={(c) => {
              setOpenChat({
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
      </Suspense>

      <PwaInstallCapsule
        suppress={Boolean(
          openChat ||
          startChatOpen ||
          settingsOpen ||
          privacyOpen ||
          editProfileOpen ||
          aboutOpen ||
          studioModal.open ||
          activeFriendProfile,
        )}
        guideOpen={pwaGuideOpen}
        onGuideClose={() => setPwaGuideOpen(false)}
      />
    </div>
  );
}
