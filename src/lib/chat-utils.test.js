import { describe, expect, it } from "bun:test";
import {
  buildTypingIndicatorText,
  formatChatMessagePreview,
  formatDurationClock,
  pickLatestMessagesByConversation,
} from "./chat-utils";
import { filterEmojiCatalog } from "./emoji-catalog";
import { extractUrls, isFacebookUrl, parseYouTubeId } from "./chat-media";

describe("Phase 3 Chat Utilities & Performance Helpers", () => {
  it("picks latest message per conversation in O(n) without N+1 queries", () => {
    const orderedDesc = [
      { conversation_id: "c1", content: "الأحدث في 1", created_at: "2026-12-10T10:05:00Z" },
      { conversation_id: "c2", content: "الأحدث في 2", created_at: "2026-12-10T10:04:00Z" },
      { conversation_id: "c1", content: "الأقدم في 1", created_at: "2026-12-10T10:01:00Z" },
      { conversation_id: "c2", content: "الأقدم في 2", created_at: "2026-12-10T10:00:00Z" },
    ];
    const map = pickLatestMessagesByConversation(orderedDesc);
    expect(map.size).toBe(2);
    expect(map.get("c1")?.content).toBe("الأحدث في 1");
    expect(map.get("c2")?.content).toBe("الأحدث في 2");
  });

  it("formats chat message previews cleanly across media types and deletions", () => {
    expect(formatChatMessagePreview(null)).toBe("لا رسائل بعد");
    expect(formatChatMessagePreview({ is_deleted: true, content: "سر" })).toBe(
      "تم حذف هذه الرسالة",
    );
    expect(formatChatMessagePreview({ message_type: "audio" })).toBe("رسالة صوتية");
    expect(formatChatMessagePreview({ message_type: "image", content: "[صورة: photo.jpg]" })).toBe(
      "صورة",
    );
    expect(formatChatMessagePreview({ message_type: "text", content: "مرحباً بالجميع" })).toBe(
      "مرحباً بالجميع",
    );
  });

  it("formats real-time typing indicator labels for private and group conversations", () => {
    expect(buildTypingIndicatorText([], false)).toBeNull();
    expect(buildTypingIndicatorText(["أحمد"], false)).toBe("يكتب الآن...");
    expect(buildTypingIndicatorText(["سارة"], true)).toBe("سارة يكتب الآن...");
    expect(buildTypingIndicatorText(["سارة", "عمر", "ليلى"], true)).toBe("سارة و2 آخرون يكتبون...");
  });

  it("formats audio recording and playback durations deterministically", () => {
    expect(formatDurationClock(0)).toBe("0:00");
    expect(formatDurationClock(9)).toBe("0:09");
    expect(formatDurationClock(60)).toBe("1:00");
    expect(formatDurationClock(-5)).toBe("0:00");
  });

  it("filters curated emoji catalog by Arabic semantic tags", () => {
    const heartResults = filterEmojiCatalog("قلب");
    expect(heartResults.some((item) => item.char === "❤️")).toBe(true);

    const animeSword = filterEmojiCatalog("سيف");
    expect(animeSword.some((item) => item.char === "⚔️")).toBe(true);

    expect(filterEmojiCatalog("كلمة_غير_موجودة_123")).toEqual([]);
  });

  it("extracts URLs and validates YouTube / Facebook links safely", () => {
    const urls = extractUrls(
      "شاهد هذا https://youtu.be/dQw4w9WgXcQ! و أيضاً https://fb.watch/abc/",
    );
    expect(urls.length).toBe(2);
    expect(parseYouTubeId(urls[0])).toBe("dQw4w9WgXcQ");
    expect(isFacebookUrl(urls[1])).toBe(true);
    expect(parseYouTubeId("https://example.com")).toBeNull();
  });
});
