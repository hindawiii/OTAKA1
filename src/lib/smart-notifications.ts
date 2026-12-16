export type SmartNotifCategory = "message" | "group" | "anime" | "achievement";

export type SmartNotifAction =
  | { type: "chat"; chatId: string }
  | { type: "anime"; tab: "news" | "tracking" | "quotes" }
  | { type: "room"; roomId: "jp" | "en" }
  | { type: "profile" };

export type SmartNotification = {
  id: string;
  category: SmartNotifCategory;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
  action: SmartNotifAction;
  count?: number;
  senderAvatar?: string;
};

export type PendingQuickReply = {
  id: string;
  text: string;
  ts: number;
  status: "delivered" | "read";
};

export const SMART_NOTIFY_EVENT = "otk:smart-notify";
const NOTIFS_STORAGE_KEY = "ogd:smart-notifs:v1";
const QUICK_REPLY_PREFIX = "ogd:chat:quick-replies:";
const CHAT_MSGS_V2_PREFIX = "ogd:chat:msgs:v2:";

export const INITIAL_SMART_NOTIFICATIONS: SmartNotification[] = [
  {
    id: "sn-group-requests",
    category: "group",
    title: "طلبات انضمام جديدة",
    body: "لديك طلبان للانضمام في مجموعة «نقاش Attack on Titan» بانتظار موافقة المشرف.",
    timeLabel: "الآن",
    read: false,
    action: { type: "chat", chatId: "c5" },
  },
  {
    id: "sn-naruto-msg",
    category: "message",
    title: "رسالة في مجموعة ناروتو",
    body: "محمد: صدرت الحلقة 289 للمناقشة الآن — شاركونا تقييمكم.",
    timeLabel: "منذ 15 د",
    read: false,
    action: { type: "chat", chatId: "c1" },
  },
  {
    id: "sn-anime-schedule",
    category: "anime",
    title: "تحديث جدول الحلقات",
    body: "أُضيفت مواعيد بث حلقات الموسم الجديد إلى قسم الأنمي.",
    timeLabel: "منذ ساعة",
    read: false,
    action: { type: "anime", tab: "news" },
  },
  {
    id: "sn-room-jp",
    category: "achievement",
    title: "تحدي غرفة اليابانية",
    body: "ألعاب تفاعلية جديدة: سرعة الكانا وبناء جمل الأنمي بانتظارك.",
    timeLabel: "اليوم",
    read: true,
    action: { type: "room", roomId: "jp" },
  },
];

export function emitSmartNotification(
  notif: Omit<SmartNotification, "id" | "timeLabel" | "read"> & { id?: string },
): void {
  if (typeof window === "undefined") return;
  const payload: SmartNotification = {
    id: notif.id || `sn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timeLabel: "الآن",
    read: false,
    ...notif,
  };
  window.dispatchEvent(new CustomEvent<SmartNotification>(SMART_NOTIFY_EVENT, { detail: payload }));
}

const EN_SEED_NOTIFICATIONS: Record<
  string,
  Pick<SmartNotification, "title" | "body" | "timeLabel">
> = {
  "sn-group-requests": {
    title: "New Join Requests",
    body: "You have 2 pending join requests in «Attack on Titan Hub» awaiting moderator approval.",
    timeLabel: "Now",
  },
  "sn-naruto-msg": {
    title: "Message in Naruto Group",
    body: "Mohammed: Episode 289 discussion is live now — share your rating.",
    timeLabel: "15m ago",
  },
  "sn-anime-schedule": {
    title: "Episode Schedule Updated",
    body: "New seasonal broadcast air times were added to the Anime Hub.",
    timeLabel: "1h ago",
  },
  "sn-room-jp": {
    title: "Japanese Room Challenge",
    body: "New interactive drills: Kana Speed and Anime Sentence Builder await you.",
    timeLabel: "Today",
  },
};

function localizeTimeLabelToEn(label: string): string {
  if (label === "الآن") return "Now";
  if (label === "اليوم") return "Today";
  if (label === "أمس") return "Yesterday";
  if (label === "منذ ساعة") return "1h ago";
  const minsMatch = label.match(/^منذ\s+(\d+)\s+د$/);
  if (minsMatch) return `${minsMatch[1]}m ago`;
  const hrsMatch = label.match(/^منذ\s+(\d+)\s+س$/);
  if (hrsMatch) return `${hrsMatch[1]}h ago`;
  return label;
}

export function localizeSmartNotification(
  item: SmartNotification,
  locale: "ar" | "en",
): SmartNotification {
  if (locale === "ar") return item;
  const match = EN_SEED_NOTIFICATIONS[item.id];
  if (!match) {
    return {
      ...item,
      timeLabel: localizeTimeLabelToEn(item.timeLabel),
    };
  }
  return { ...item, ...match };
}

export function loadSmartNotifications(): SmartNotification[] {
  if (typeof window === "undefined") return INITIAL_SMART_NOTIFICATIONS;
  try {
    const raw = window.localStorage.getItem(NOTIFS_STORAGE_KEY);
    if (!raw) return INITIAL_SMART_NOTIFICATIONS;
    const parsed = JSON.parse(raw) as SmartNotification[];
    return Array.isArray(parsed) ? parsed : INITIAL_SMART_NOTIFICATIONS;
  } catch {
    return INITIAL_SMART_NOTIFICATIONS;
  }
}

export function saveSmartNotifications(items: SmartNotification[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NOTIFS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* ignore storage limits */
  }
}

export function coalesceNotificationQueue(
  queue: SmartNotification[],
  incoming: SmartNotification,
): SmartNotification[] {
  if (incoming.action.type !== "chat") {
    return [...queue.filter((item) => item.id !== incoming.id), incoming];
  }
  const targetChatId = incoming.action.chatId;
  const idx = queue.findIndex(
    (item) => item.action.type === "chat" && item.action.chatId === targetChatId,
  );
  if (idx === -1) return [...queue, incoming];

  const existing = queue[idx];
  const merged: SmartNotification = {
    ...existing,
    title: incoming.title,
    body: incoming.body,
    timeLabel: incoming.timeLabel,
    count: (existing.count ?? 1) + (incoming.count ?? 1),
  };
  return queue.map((item, i) => (i === idx ? merged : item));
}

export function saveQuickReplyLocal(chatId: string, text: string): void {
  if (typeof window === "undefined") return;
  const cleaned = text.trim();
  if (!cleaned) return;
  const replyId = `qr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = Date.now();

  try {
    const v2Key = `${CHAT_MSGS_V2_PREFIX}${chatId}`;
    const v2Raw = window.localStorage.getItem(v2Key);
    if (v2Raw) {
      const existing = JSON.parse(v2Raw) as Array<Record<string, unknown>>;
      if (Array.isArray(existing)) {
        existing.push({
          id: replyId,
          from: "me",
          text: cleaned,
          ts: now,
          status: "delivered",
        });
        window.localStorage.setItem(v2Key, JSON.stringify(existing));
        return;
      }
    }

    const pendingKey = `${QUICK_REPLY_PREFIX}${chatId}`;
    const pendingRaw = window.localStorage.getItem(pendingKey);
    const pending = pendingRaw ? (JSON.parse(pendingRaw) as PendingQuickReply[]) : [];
    const safeList = Array.isArray(pending) ? pending : [];
    safeList.push({ id: replyId, text: cleaned, ts: now, status: "delivered" });
    window.localStorage.setItem(pendingKey, JSON.stringify(safeList));
  } catch {
    /* ignore storage limits */
  }
}

export function consumePendingQuickReplies(chatId: string): PendingQuickReply[] {
  if (typeof window === "undefined") return [];
  try {
    const pendingKey = `${QUICK_REPLY_PREFIX}${chatId}`;
    const raw = window.localStorage.getItem(pendingKey);
    if (!raw) return [];
    window.localStorage.removeItem(pendingKey);
    const parsed = JSON.parse(raw) as PendingQuickReply[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
