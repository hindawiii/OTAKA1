import type {
  ChatFileAttachment,
  ChatImageAttachment,
  ChatLocationAttachment,
} from "@/lib/chat-media";
import type { GroupJoinPolicy, GroupMember } from "@/lib/group-settings";
import type { ChatI18n, Locale } from "@/lib/i18n";

export type ReactionEntry = {
  count: number;
  mine: boolean;
};

export type ChatMsg = {
  id: string;
  kind?: "message" | "system";
  from: "me" | "them";
  senderName?: string;
  senderAvatar?: string;
  senderColor?: string;
  text: string;
  ts: number;
  edited?: boolean;
  deleted?: boolean;
  pinned?: boolean;
  starred?: boolean;
  status?: "sent" | "delivered" | "read";
  reaction?: string;
  reactions?: Record<string, ReactionEntry>;
  viewOnce?: boolean;
  viewed?: boolean;
  batchId?: string;
  mediaLoaded?: boolean;
  replyTo?: { id: string; text: string; from: "me" | "them"; senderName?: string };
  forwardedFrom?: string;
  audio?: { url: string; duration: number; waveform: number[]; mediaKey?: string; mime?: string };
  image?: ChatImageAttachment & { mediaKey?: string };
  sticker?: {
    dataUrl: string;
    width?: number;
    height?: number;
    mediaKey?: string;
    captionText?: string;
  };
  file?: ChatFileAttachment & { mediaKey?: string };
  location?: ChatLocationAttachment;
  translation?: string;
};

export type ChatMeta = {
  id: string;
  name: string;
  avatar: string;
  color?: string;
  online?: boolean;
  muted?: boolean;
  isGroup?: boolean;
  isPinned?: boolean;
  conversationId?: string;
  description?: string;
  joinPolicy?: GroupJoinPolicy;
  inviteCode?: string;
  isAdmin?: boolean;
  members?: GroupMember[];
};

export type ForwardTarget = {
  id: string;
  name: string;
  avatar: string;
  color?: string;
  isGroup?: boolean;
  conversationId?: string;
};

export type ActiveTray =
  { kind: "none" } | { kind: "attach" } | { kind: "emoji"; target: "composer" | string };

export type RecState = "idle" | "recording" | "paused" | "preview";

export const REACTIONS = ["❤️", "😂", "🔥", "😮", "😢", "👍"];

export const DEFAULT_GROUP_MEMBERS: GroupMember[] = [
  { name: "أنت", avatar: "أ", role: "مشرف", color: "linear-gradient(135deg, #4ECDC4, #2d8a84)" },
  {
    name: "أحمد",
    avatar: "أ",
    role: "مشرف مساعد",
    color: "linear-gradient(135deg, #FF6B6B, #FF8E8E)",
  },
  { name: "سارة", avatar: "س", color: "linear-gradient(135deg, #9B59B6, #8E44AD)" },
  { name: "محمد", avatar: "م", color: "linear-gradient(135deg, #3498DB, #2980B9)" },
  { name: "يوكي", avatar: "ي", color: "linear-gradient(135deg, #10B981, #059669)" },
];

export const SENDER_STYLE_MAP: Record<string, { bg: string; text: string }> = {
  أحمد: { bg: "linear-gradient(135deg, #FF6B6B, #EE5253)", text: "var(--otk-coral-ink, #FF9E9E)" },
  Ahmed: { bg: "linear-gradient(135deg, #FF6B6B, #EE5253)", text: "var(--otk-coral-ink, #FF9E9E)" },
  سارة: { bg: "linear-gradient(135deg, #9B59B6, #8E44AD)", text: "var(--otk-purple-ink, #D8B4FE)" },
  Sara: { bg: "linear-gradient(135deg, #9B59B6, #8E44AD)", text: "var(--otk-purple-ink, #D8B4FE)" },
  محمد: { bg: "linear-gradient(135deg, #3498DB, #2980B9)", text: "var(--otk-sky-ink, #7DD3FC)" },
  Mohammed: {
    bg: "linear-gradient(135deg, #3498DB, #2980B9)",
    text: "var(--otk-sky-ink, #7DD3FC)",
  },
  يوكي: { bg: "linear-gradient(135deg, #10B981, #059669)", text: "var(--otk-green-ink, #6EE7B7)" },
  Yuki: { bg: "linear-gradient(135deg, #10B981, #059669)", text: "var(--otk-green-ink, #6EE7B7)" },
  كاي: { bg: "linear-gradient(135deg, #F59E0B, #D97706)", text: "var(--otk-gold-ink, #FCD34D)" },
  Kai: { bg: "linear-gradient(135deg, #F59E0B, #D97706)", text: "var(--otk-gold-ink, #FCD34D)" },
  رين: { bg: "linear-gradient(135deg, #6366F1, #4F46E5)", text: "var(--otk-indigo-ink, #A5B4FC)" },
  Ren: { bg: "linear-gradient(135deg, #6366F1, #4F46E5)", text: "var(--otk-indigo-ink, #A5B4FC)" },
  تارو: { bg: "linear-gradient(135deg, #EC4899, #DB2777)", text: "var(--otk-coral-ink, #F9A8D4)" },
  Taro: { bg: "linear-gradient(135deg, #EC4899, #DB2777)", text: "var(--otk-coral-ink, #F9A8D4)" },
  ليلى: { bg: "linear-gradient(135deg, #14B8A6, #0D9488)", text: "var(--otk-accent-ink, #5EEAD4)" },
  Layla: {
    bg: "linear-gradient(135deg, #14B8A6, #0D9488)",
    text: "var(--otk-accent-ink, #5EEAD4)",
  },
};

export function getSenderPalette(name?: string, fallbackBg?: string) {
  if (name && SENDER_STYLE_MAP[name]) return SENDER_STYLE_MAP[name];
  return {
    bg: fallbackBg || "linear-gradient(135deg, #6366f1, #8b5cf6)",
    text: "var(--otk-indigo-ink, #93C5FD)",
  };
}

export function msgsStorageKey(chatId: string) {
  return `ogd:chat:msgs:v2:${chatId}`;
}

export function legacyMsgsStorageKey(chatId: string) {
  return `ogd:chat:msgs:${chatId}`;
}

export function pinStorageKey(chatId: string) {
  return `ogd:chat:pinned-msg:${chatId}`;
}

export function describeMessagePreview(
  m: Partial<ChatMsg> | null | undefined,
  conv?: ChatI18n["conversation"],
  locale?: Locale,
): string {
  if (!m) return "";
  const isEn = locale === "en" || conv?.photoAlt === "Shared photo";
  if (m.deleted) return conv?.deletedMsgText ?? (isEn ? "Deleted message" : "رسالة محذوفة");
  if (m.text?.trim()) return m.text.trim();
  if (m.image) {
    return m.viewOnce
      ? (conv?.viewOncePhotoHidden ?? (isEn ? "View-once photo" : "صورة تُعرض مرة واحدة"))
      : (conv?.photoAlt ?? (isEn ? "Shared photo" : "صورة مشاركة"));
  }
  if (m.sticker) {
    return conv?.stickerAlt ?? (isEn ? "Sticker" : "ملصق");
  }
  if (m.file) return `${conv?.attachDoc ?? (isEn ? "Document" : "مستند")}: ${m.file.name}`;
  if (m.location)
    return `${conv?.attachLocation ?? (isEn ? "Location" : "موقع")}: ${m.location.label}`;
  if (m.audio) return conv?.voiceRecAria ?? (isEn ? "Voice message" : "رسالة صوتية");
  return isEn ? "Message" : "رسالة";
}

export function getDateChipLabel(
  ts: number,
  locale: Locale,
  todayStr: string,
  yestStr: string,
): string {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return todayStr;
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return yestStr;
  return d.toLocaleDateString(locale === "en" ? "en-US" : "ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function getNormalizedReactions(msg: ChatMsg): Record<string, ReactionEntry> {
  if (msg.reactions && Object.keys(msg.reactions).length > 0) return msg.reactions;
  if (msg.reaction) return { [msg.reaction]: { count: 1, mine: true } };
  return {};
}

export function formatRelativeRequestTime(ts: number, locale: Locale = "ar"): string {
  const diffMin = Math.max(1, Math.round((Date.now() - ts) / 60_000));
  if (locale === "en") {
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${Math.round(diffHr / 24)}d ago`;
  }
  if (diffMin < 60) return `منذ ${diffMin} د`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `منذ ${diffHr} س`;
  return `منذ ${Math.round(diffHr / 24)} ي`;
}

export function parseStoredPins(chatId: string): string[] {
  try {
    const raw = localStorage.getItem(pinStorageKey(chatId));
    if (!raw) return [];
    if (raw.startsWith("[")) {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
    }
    return [raw];
  } catch {
    return [];
  }
}
