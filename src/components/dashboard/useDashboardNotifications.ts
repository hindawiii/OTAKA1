import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { AnimeTabId } from "../anime/AnimeMangaSection";
import type { ChatMeta } from "../chat/ChatConversation";
import { INITIAL_CHATS, localizeChatThread } from "../chat/chat-seeds";
import type { LiveChat } from "@/hooks/useChatData";
import { sendTextMessage } from "@/hooks/useChatData";
import type { I18nDictionary, Locale } from "@/lib/i18n";
import {
  dispatchMobilePushNotification,
  getPushPermissionState,
  loadPushNotificationsEnabled,
  requestMobilePushPermission,
  savePushNotificationsEnabled,
} from "@/lib/pwa";
import {
  coalesceNotificationQueue,
  loadSmartNotifications,
  saveQuickReplyLocal,
  saveSmartNotifications,
  SMART_NOTIFY_EVENT,
  type SmartNotifAction,
  type SmartNotification,
} from "@/lib/smart-notifications";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import { type TrackingStatus } from "@/hooks/useUserLists";
import { PREF_SOUND_KEY, PREF_TOASTS_KEY, readBoolPref, type Section } from "./dashboard-utils";

type UseDashboardNotificationsOptions = {
  userId: string | null;
  locale: Locale;
  dash: I18nDictionary["dashboard"];
  liveChats: LiveChat[];
  hasModalOpen: boolean;
  onCloseNotifSheet: () => void;
  onSelectSection: (s: Section) => void;
  onFocusAnime: (focus: { tab?: AnimeTabId; filter?: TrackingStatus | "all" }) => void;
  onOpenChat: (chat: ChatMeta & { conversationId?: string }) => void;
};

export function useDashboardNotifications({
  userId,
  locale,
  dash,
  liveChats,
  hasModalOpen,
  onCloseNotifSheet,
  onSelectSection,
  onFocusAnime,
  onOpenChat,
}: UseDashboardNotificationsOptions) {
  const navigate = useNavigate();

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

  const [smartToastsEnabled, setSmartToastsEnabled] = useState(() =>
    readBoolPref(PREF_TOASTS_KEY, true),
  );
  const [soundEnabled, setSoundEnabled] = useState(() => readBoolPref(PREF_SOUND_KEY, true));
  const [mobilePushEnabled, setMobilePushEnabled] = useState(() => {
    if (typeof window === "undefined") return false;
    return loadPushNotificationsEnabled() && getPushPermissionState() === "granted";
  });
  const [mobilePushHint, setMobilePushHint] = useState<string | null>(null);

  const toastTouchStartY = useRef<number | null>(null);
  const toastReplyInputRef = useRef<HTMLInputElement>(null);
  const didSeedToastsRef = useRef(false);

  useEffect(() => {
    saveSmartNotifications(notifications);
  }, [notifications]);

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
        void dispatchMobilePushNotification(detail.title, detail.body, "/dashboard", locale);
      }
    };
    window.addEventListener(SMART_NOTIFY_EVENT, onSmartNotify);
    return () => window.removeEventListener(SMART_NOTIFY_EVENT, onSmartNotify);
  }, [locale, mobilePushEnabled, smartToastsEnabled]);

  useEffect(() => {
    if (activeToast || toastExiting || toastQueue.length === 0) return;
    if (!smartToastsEnabled || hasModalOpen) return;
    const [next, ...rest] = toastQueue;
    setToastQueue(rest);
    setToastPaused(false);
    setToastReplyOpen(false);
    setToastReplyText("");
    setToastReplySent(false);
    setToastDragY(0);
    setActiveToast(next);
  }, [activeToast, hasModalOpen, smartToastsEnabled, toastExiting, toastQueue]);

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

  useEffect(() => {
    if (!activeToast || toastExiting || toastPaused || toastReplyOpen || toastReplySent) return;
    const timer = window.setTimeout(() => {
      dismissActiveToast();
    }, 4500);
    return () => clearTimeout(timer);
  }, [activeToast, dismissActiveToast, toastExiting, toastPaused, toastReplyOpen, toastReplySent]);

  const handleToastQuickReply = useCallback(async () => {
    const cleaned = toastReplyText.trim();
    if (!cleaned || !activeToast || activeToast.action.type !== "chat" || toastReplySending) return;
    const targetChatId = activeToast.action.chatId;
    const targetNotifId = activeToast.id;

    setToastReplySending(true);
    try {
      const isLiveTarget =
        isSupabaseConfigured() && userId && liveChats.some((c) => c.id === targetChatId);
      if (isLiveTarget && userId) {
        await sendTextMessage(targetChatId, userId, cleaned);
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
  }, [activeToast, dismissActiveToast, liveChats, toastReplySending, toastReplyText, userId]);

  const executeNotifAction = useCallback(
    (notif: SmartNotification) => {
      setNotifications((prev) =>
        prev.map((item) => (item.id === notif.id ? { ...item, read: true } : item)),
      );
      onCloseNotifSheet();
      dismissActiveToast();

      const act: SmartNotifAction = notif.action;
      if (act.type === "chat") {
        onSelectSection("messages");
        const foundLive = liveChats.find((l) => l.id === act.chatId);
        if (foundLive) {
          onOpenChat({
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
          const localizedSeed = localizeChatThread(seed, locale);
          onOpenChat({
            id: localizedSeed.id,
            name: localizedSeed.name,
            avatar: localizedSeed.avatar,
            color: localizedSeed.color,
            isGroup: localizedSeed.isGroup,
            description: localizedSeed.description,
            joinPolicy: localizedSeed.joinPolicy,
            inviteCode: localizedSeed.inviteCode,
            isAdmin: localizedSeed.isAdmin,
          });
        }
      } else if (act.type === "anime") {
        onFocusAnime({ tab: act.tab, filter: "all" });
        onSelectSection("anime");
      } else if (act.type === "room") {
        void navigate({ to: "/room/$id", params: { id: act.roomId } });
      } else if (act.type === "profile") {
        onSelectSection("profile");
      }
    },
    [
      dismissActiveToast,
      liveChats,
      locale,
      navigate,
      onCloseNotifSheet,
      onFocusAnime,
      onOpenChat,
      onSelectSection,
    ],
  );

  const togglePref = useCallback((pref: "toasts" | "sound" | "stars") => {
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
  }, []);

  const handleToggleMobilePush = useCallback(async () => {
    setMobilePushHint(null);
    if (mobilePushEnabled) {
      savePushNotificationsEnabled(false);
      setMobilePushEnabled(false);
      return;
    }
    const status = await requestMobilePushPermission(locale);
    if (status === "granted") {
      setMobilePushEnabled(true);
    } else if (status === "unsupported") {
      setMobilePushHint(dash.toast.pushUnsupported);
    } else {
      setMobilePushEnabled(false);
      setMobilePushHint(dash.toast.pushBlocked);
    }
  }, [dash.toast.pushBlocked, dash.toast.pushUnsupported, locale, mobilePushEnabled]);

  const unreadNotifs = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const dismissNotificationById = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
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
  };
}
