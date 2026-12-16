import type { Locale } from "./i18n/types";

export type PreviewableMessage = {
  is_deleted?: boolean | null;
  message_type?: string | null;
  content?: string | null;
};

export function formatChatMessagePreview(
  msg: PreviewableMessage | null | undefined,
  locale: Locale = "ar",
): string {
  const isEn = locale === "en";
  if (!msg) return isEn ? "No messages yet" : "لا رسائل بعد";
  if (msg.is_deleted) return isEn ? "This message was deleted" : "تم حذف هذه الرسالة";
  switch (msg.message_type) {
    case "audio":
      return isEn ? "Voice message" : "رسالة صوتية";
    case "image":
      return msg.content && !msg.content.startsWith("[صورة") && !msg.content.startsWith("[Photo")
        ? msg.content
        : isEn
          ? "Photo"
          : "صورة";
    case "video":
      return isEn ? "Video clip" : "مقطع فيديو";
    case "file":
      return msg.content || (isEn ? "File" : "ملف");
    case "sticker":
      return isEn ? "Sticker" : "ملصق";
    case "text":
    default:
      return msg.content ?? "";
  }
}

export function pickLatestMessagesByConversation<T extends { conversation_id: string }>(
  orderedDescRows: T[],
): Map<string, T> {
  const latestMap = new Map<string, T>();
  for (const row of orderedDescRows) {
    if (!latestMap.has(row.conversation_id)) {
      latestMap.set(row.conversation_id, row);
    }
  }
  return latestMap;
}

export function formatDurationClock(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function buildTypingIndicatorText(
  typingNames: string[],
  isGroup = false,
  locale: Locale = "ar",
): string | null {
  const clean = typingNames
    .map((n) => n.trim())
    .filter(Boolean)
    .map((n) => (n === "__anon__" ? (locale === "en" ? "Someone" : "أحد الأعضاء") : n));
  if (clean.length === 0) return null;
  if (locale === "en") {
    if (!isGroup) return "Typing...";
    if (clean.length === 1) return `${clean[0]} is typing...`;
    return `${clean[0]} and ${clean.length - 1} others typing...`;
  }
  if (!isGroup) return "يكتب الآن...";
  if (clean.length === 1) return `${clean[0]} يكتب الآن...`;
  return `${clean[0]} و${clean.length - 1} آخرون يكتبون...`;
}
