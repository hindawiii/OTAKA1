export type PreviewableMessage = {
  is_deleted?: boolean | null;
  message_type?: string | null;
  content?: string | null;
};

export function formatChatMessagePreview(msg: PreviewableMessage | null | undefined): string {
  if (!msg) return "لا رسائل بعد";
  if (msg.is_deleted) return "تم حذف هذه الرسالة";
  switch (msg.message_type) {
    case "audio":
      return "رسالة صوتية";
    case "image":
      return msg.content && !msg.content.startsWith("[صورة") ? msg.content : "صورة";
    case "video":
      return "مقطع فيديو";
    case "file":
      return msg.content || "ملف";
    case "sticker":
      return "ملصق";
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

export function buildTypingIndicatorText(typingNames: string[], isGroup = false): string | null {
  const clean = typingNames.map((n) => n.trim()).filter(Boolean);
  if (clean.length === 0) return null;
  if (!isGroup) return "يكتب الآن...";
  if (clean.length === 1) return `${clean[0]} يكتب الآن...`;
  return `${clean[0]} و${clean.length - 1} آخرون يكتبون...`;
}
