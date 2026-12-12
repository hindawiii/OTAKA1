import {
  Fragment,
  type ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  CornerUpLeft,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Forward,
  Image as ImageIcon,
  Languages,
  MapPin,
  Mic,
  MoreVertical,
  Pause,
  Pin,
  PinOff,
  Play,
  Plus,
  Reply,
  Search,
  Send,
  Smile,
  Square,
  Star,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { translateText } from "@/lib/ai.functions";
import { playUiSound } from "@/lib/ui-sounds";
import {
  compressImageToDataUrl,
  extractUrls,
  formatFileSize,
  loadMediaBlob,
  saveMediaBlob,
  type ChatFileAttachment,
  type ChatImageAttachment,
  type ChatLocationAttachment,
} from "@/lib/chat-media";
import {
  buildGroupInviteUrl,
  DEFAULT_INVITE_FRIENDS,
  encodeGroupDescription,
  generateInviteCode,
  getOrInitGroupMeta,
  saveGroupMeta,
  type GroupJoinPolicy,
  type GroupJoinRequest,
  type GroupMember,
  type GroupMeta,
} from "@/lib/group-settings";
import {
  editTextMessage,
  markConversationRead,
  sendTextMessage,
  sendTypingSignal,
  softDeleteMessage,
  toggleMessageReaction,
  useConversationTyping,
  useLiveMessages,
} from "@/hooks/useChatData";
import { buildTypingIndicatorText, formatDurationClock } from "@/lib/chat-utils";
import { useScrollLock } from "@/hooks/useScrollLock";
import { supabase } from "@/integrations/supabase/client";
import { consumePendingQuickReplies } from "@/lib/smart-notifications";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import EmojiPickerPanel from "./EmojiPickerPanel";
import LinkPreviewCard from "./LinkPreviewCard";
import MediaGalleryDrawer, { type VaultTab } from "./MediaGalleryDrawer";
import ChatInfoModal from "./ChatInfoModal";
import { ChatConfirmClearModal, ChatForwardModal } from "./ChatDialogs";
import "./chat-conversation.css";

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
  replyTo?: { id: string; text: string; from: "me" | "them"; senderName?: string };
  forwardedFrom?: string;
  audio?: { url: string; duration: number; waveform: number[] };
  image?: ChatImageAttachment & { mediaKey?: string };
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

type ActiveTray =
  { kind: "none" } | { kind: "attach" } | { kind: "emoji"; target: "composer" | string };
type RecState = "idle" | "recording" | "paused" | "preview";

const REACTIONS = ["❤️", "😂", "🔥", "😮", "😢", "👍"];

const DEFAULT_GROUP_MEMBERS: GroupMember[] = [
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

const SENDER_STYLE_MAP: Record<string, { bg: string; text: string }> = {
  أحمد: { bg: "linear-gradient(135deg, #FF6B6B, #EE5253)", text: "var(--otk-coral-ink, #FF9E9E)" },
  سارة: { bg: "linear-gradient(135deg, #9B59B6, #8E44AD)", text: "var(--otk-purple-ink, #D8B4FE)" },
  محمد: { bg: "linear-gradient(135deg, #3498DB, #2980B9)", text: "var(--otk-sky-ink, #7DD3FC)" },
  يوكي: { bg: "linear-gradient(135deg, #10B981, #059669)", text: "var(--otk-green-ink, #6EE7B7)" },
  كاي: { bg: "linear-gradient(135deg, #F59E0B, #D97706)", text: "var(--otk-gold-ink, #FCD34D)" },
  رين: { bg: "linear-gradient(135deg, #6366F1, #4F46E5)", text: "var(--otk-indigo-ink, #A5B4FC)" },
  تارو: { bg: "linear-gradient(135deg, #EC4899, #DB2777)", text: "var(--otk-coral-ink, #F9A8D4)" },
  ليلى: { bg: "linear-gradient(135deg, #14B8A6, #0D9488)", text: "var(--otk-accent-ink, #5EEAD4)" },
};

function getSenderPalette(name?: string, fallbackBg?: string) {
  if (name && SENDER_STYLE_MAP[name]) return SENDER_STYLE_MAP[name];
  return {
    bg: fallbackBg || "linear-gradient(135deg, #6366f1, #8b5cf6)",
    text: "var(--otk-indigo-ink, #93C5FD)",
  };
}

function msgsStorageKey(chatId: string) {
  return `ogd:chat:msgs:v2:${chatId}`;
}

function legacyMsgsStorageKey(chatId: string) {
  return `ogd:chat:msgs:${chatId}`;
}

function pinStorageKey(chatId: string) {
  return `ogd:chat:pinned-msg:${chatId}`;
}

function describeMessagePreview(m: Partial<ChatMsg> | null | undefined): string {
  if (!m) return "";
  if (m.deleted) return "رسالة محذوفة";
  if (m.text?.trim()) return m.text.trim();
  if (m.image) return m.viewOnce ? "صورة تُعرض مرة واحدة" : "صورة مشاركة";
  if (m.file) return `مستند: ${m.file.name}`;
  if (m.location) return `موقع: ${m.location.label}`;
  if (m.audio) return "رسالة صوتية";
  return "رسالة";
}

function buildSeedMessages(chat: ChatMeta): { messages: ChatMsg[]; unreadAnchorId: string | null } {
  const now = Date.now();
  const min = 60_000;
  const hour = 3_600_000;
  const day = 86_400_000;

  if (chat.id === "c1") {
    return {
      unreadAnchorId: "c1-5",
      messages: [
        {
          id: "c1-sys-1",
          kind: "system",
          from: "them",
          text: "أنشأ أحمد مجموعة «مجموعة ناروتو» — الانضمام المباشر مفعّل",
          ts: now - day - 4 * hour,
        },
        {
          id: "c1-1",
          from: "them",
          senderName: "أحمد",
          senderAvatar: "أ",
          text: "مرحباً يا رفاق! هل شاهدتم حلقة الأسبوع الجديدة؟ القتال الأخير فاق كل التوقعات.",
          ts: now - day - 2 * hour,
        },
        {
          id: "c1-2",
          from: "them",
          senderName: "سارة",
          senderAvatar: "س",
          text: "نعم! التحريك في الدقيقة السادسة عشرة والموسيقى التصويرية أعادتنا لأجواء شيبودن الكلاسيكية.",
          ts: now - day - 2 * hour + 3 * min,
          reactions: { "🔥": { count: 4, mine: false }, "❤️": { count: 2, mine: true } },
        },
        {
          id: "c1-3",
          from: "me",
          text: "أتفق تماماً، خصوصاً انتقال الكاميرا السريع ولحظة استرجاع الذكريات قبل الضربة الحاسمة.",
          ts: now - 3 * hour,
          status: "read",
        },
        {
          id: "c1-4",
          from: "them",
          senderName: "يوكي",
          senderAvatar: "ي",
          text: "بالمناسبة، مصطلح «Kage Bunshin» في الحلقة يُنطق بشدة خفيفة على الكاف — سأضيفه لغرفة اليابانية اليوم.",
          ts: now - 95 * min,
          replyTo: {
            id: "c1-3",
            text: "أتفق تماماً، خصوصاً انتقال الكاميرا السريع ولحظة استرجاع الذكريات...",
            from: "me",
          },
        },
        {
          id: "c1-5",
          from: "them",
          senderName: "محمد",
          senderAvatar: "م",
          text: "صدرت الحلقة 289 للمناقشة الآن! شاركونا تقييمكم من 10 وتوقعاتكم للأسبوع القادم.",
          ts: now - 25 * min,
        },
        {
          id: "c1-6",
          from: "them",
          senderName: "محمد",
          senderAvatar: "م",
          text: "ملاحظة: يفضّل وضع تحذير الحرق قبل أي تفاصيل من المانجا.",
          ts: now - 23 * min,
          reactions: { "👍": { count: 3, mine: false } },
        },
        {
          id: "c1-link",
          from: "them",
          senderName: "سارة",
          senderAvatar: "س",
          text: "شاركتُ معكم أغنية البداية الحماسية لهذا الآرك على يوتيوب 🎵 https://www.youtube.com/watch?v=yK8vK0kS8aA",
          ts: now - 14 * min,
        },
      ],
    };
  }

  if (chat.id === "c2") {
    return {
      unreadAnchorId: "c2-4",
      messages: [
        {
          id: "c2-1",
          from: "them",
          senderName: "أحمد",
          senderAvatar: "أ",
          text: "أهلاً! هل وصلت إلى أحدث فصل في المانجا أم ما زلت تتابع الأنمي؟",
          ts: now - day - hour,
        },
        {
          id: "c2-2",
          from: "me",
          text: "أهلاً أحمد، قرأت الفصل أمس والأحداث دخلت في ذروة غير متوقعة أبداً.",
          ts: now - 2 * hour,
          status: "read",
        },
        {
          id: "c2-3",
          from: "me",
          text: "لكنني ما زلت متحمساً لرؤية نفس المشهد بالصوت والموسيقى في الأنمي.",
          ts: now - 2 * hour + min,
          status: "read",
        },
        {
          id: "c2-4",
          from: "them",
          senderName: "أحمد",
          senderAvatar: "أ",
          text: "هل شاهدت الحلقة الجديدة من One Piece؟ الإخراج البصري فيها مدهش.",
          ts: now - 20 * min,
        },
        {
          id: "c2-5",
          from: "them",
          senderName: "أحمد",
          senderAvatar: "أ",
          text: "إذا انتهيت منها أخبرني لنناقش نظرية النهاية.",
          ts: now - 19 * min,
        },
        {
          id: "c2-link",
          from: "them",
          senderName: "أحمد",
          senderAvatar: "أ",
          text: "وهذا منشور التحليل الذي تحدثت عنه على فيسبوك: https://www.facebook.com/share/p/otaka-anime-theory",
          ts: now - 11 * min,
        },
      ],
    };
  }

  if (chat.id === "c3") {
    return {
      unreadAnchorId: null,
      messages: [
        {
          id: "c3-sys-1",
          kind: "system",
          from: "them",
          text: "تم تفعيل إشعارات المواسم الأسبوعية والترجمات المعتمدة",
          ts: now - day - 3 * hour,
        },
        {
          id: "c3-1",
          from: "them",
          senderName: "تنبيهات الفصول",
          senderAvatar: "ت",
          text: "تذكير: تصدر حلقة الجمعة الساعة 6:30 مساءً بتوقيت مكة مع ترجمة عربية متزامنة.",
          ts: now - day - 2 * hour,
        },
        {
          id: "c3-2",
          from: "them",
          senderName: "تنبيهات الفصول",
          senderAvatar: "ت",
          text: "تم تحديث جدول مواعيد الحلقات والفصول لهذا الأسبوع — تفقد قسم المانجا للاطلاع على التفاصيل.",
          ts: now - 4 * hour,
          reactions: { "👍": { count: 2, mine: false } },
        },
      ],
    };
  }

  if (chat.id === "c4") {
    return {
      unreadAnchorId: null,
      messages: [
        {
          id: "c4-1",
          from: "them",
          senderName: "سارة",
          senderAvatar: "س",
          text: "مساء الخير! انتهيت للتو من تلوين بورتريه جديد بأسلوب الشونين في غرفة الرسم.",
          ts: now - day - 3 * hour,
        },
        {
          id: "c4-2",
          from: "me",
          text: "رائع! تفاصيل التظليل عندك تحسنت كثيراً في آخر أعمالك، سأدخل لمشاهدتها الآن.",
          ts: now - day - 2 * hour,
          status: "read",
        },
        {
          id: "c4-3",
          from: "them",
          senderName: "سارة",
          senderAvatar: "س",
          text: "شاركت لوحة جديدة في غرفة الرسم — يسعدني سماع رأيك في اختيار الألوان الدافئة.",
          ts: now - 5 * hour,
          reactions: { "❤️": { count: 1, mine: true } },
        },
      ],
    };
  }

  if (chat.id === "c5") {
    return {
      unreadAnchorId: "c5-3",
      messages: [
        {
          id: "c5-sys-1",
          kind: "system",
          from: "them",
          text: "وضع «القبول الذكي» مفعّل — طلبات الانضمام عبر الرابط تمر بموافقة المشرف",
          ts: now - day - 5 * hour,
        },
        {
          id: "c5-1",
          from: "them",
          senderName: "كاي",
          senderAvatar: "ك",
          text: "أهلاً بالجميع، برأيكم ما أكثر مشهد عالق في أذهانكم من الحلقات الأخيرة؟",
          ts: now - day - 2 * hour,
        },
        {
          id: "c5-2",
          from: "me",
          text: "بصراحة، الحوار الهادئ قبل القرار الحاسم كان أقوى من أي معركة؛ طريقة بناء التوتر عبقرية.",
          ts: now - day - hour,
          status: "read",
        },
        {
          id: "c5-3",
          from: "them",
          senderName: "سارة",
          senderAvatar: "س",
          text: "بالضبط! وإعادة سماع الألحان القديمة في المشهد الختامي أعطت النهاية ثقلاً عاطفياً كبيراً.",
          ts: now - 55 * min,
          reactions: { "🔥": { count: 5, mine: false } },
        },
        {
          id: "c5-4",
          from: "them",
          senderName: "أحمد",
          senderAvatar: "أ",
          text: "لدينا طلبان جديدان للانضمام عبر رمز الدعوة — راجع لوحة المجموعة لإقرارهما.",
          ts: now - 16 * min,
        },
      ],
    };
  }

  if (chat.id === "c6") {
    return {
      unreadAnchorId: null,
      messages: [
        {
          id: "c6-1",
          from: "them",
          senderName: "محمد",
          senderAvatar: "م",
          text: "مرحباً! وصلت اليوم لنتيجة 9/10 في تحدي «من قائل هذه العبارة؟».",
          ts: now - 2 * day + 2 * hour,
        },
        {
          id: "c6-2",
          from: "me",
          text: "نتيجة ممتازة! خصوصاً اقتباسات الأنميات الكلاسيكية كانت صعبة بعض الشيء.",
          ts: now - 2 * day + 3 * hour,
          status: "read",
        },
        {
          id: "c6-3",
          from: "them",
          senderName: "محمد",
          senderAvatar: "م",
          text: "هل نبدأ تحدي المعرفة الآن؟ جهّزت جولة جديدة في غرفة التحدي.",
          ts: now - 6 * hour,
        },
      ],
    };
  }

  if (chat.isGroup) {
    return {
      unreadAnchorId: null,
      messages: [
        {
          id: `${chat.id}-sys`,
          kind: "system",
          from: "them",
          text:
            chat.joinPolicy === "approval"
              ? `تم إنشاء «${chat.name}» مع تفعيل القبول الذكي لطلبات الانضمام`
              : `تم إنشاء مجموعة «${chat.name}» بنجاح`,
          ts: now - 5 * min,
        },
        {
          id: `${chat.id}-welcome`,
          from: "me",
          text: `أهلاً بكم جميعاً في «${chat.name}»! شاركونا آراءكم ومقترحاتكم هنا.`,
          ts: now - 2 * min,
          status: "read",
        },
      ],
    };
  }

  return {
    unreadAnchorId: null,
    messages: [
      {
        id: `${chat.id}-1`,
        from: "them",
        senderName: chat.name,
        senderAvatar: chat.avatar,
        text: "أهلاً بك! سررت ببدء المحادثة معك في أوتاكو جو.",
        ts: now - 25 * min,
      },
      {
        id: `${chat.id}-2`,
        from: "me",
        text: "أهلاً وسهلاً! كيف يسير يومك اليوم؟",
        ts: now - 10 * min,
        status: "read",
      },
    ],
  };
}

function getDateChipLabel(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "اليوم";
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "أمس";
  return d.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
}

function getNormalizedReactions(msg: ChatMsg): Record<string, ReactionEntry> {
  if (msg.reactions && Object.keys(msg.reactions).length > 0) return msg.reactions;
  if (msg.reaction) return { [msg.reaction]: { count: 1, mine: true } };
  return {};
}

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const lower = text.toLowerCase();
  const qLower = q.toLowerCase();
  const parts: (string | { match: string; idx: number })[] = [];
  let cursor = 0;
  let hit = lower.indexOf(qLower, cursor);
  let k = 0;
  while (hit !== -1) {
    if (hit > cursor) parts.push(text.slice(cursor, hit));
    parts.push({ match: text.slice(hit, hit + q.length), idx: k++ });
    cursor = hit + q.length;
    hit = lower.indexOf(qLower, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts.map((p, i) =>
    typeof p === "string" ? (
      <Fragment key={i}>{p}</Fragment>
    ) : (
      <mark key={`m-${p.idx}`} className="ogc-mark">
        {p.match}
      </mark>
    ),
  );
}

function formatRelativeRequestTime(ts: number): string {
  const diffMin = Math.max(1, Math.round((Date.now() - ts) / 60_000));
  if (diffMin < 60) return `منذ ${diffMin} د`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `منذ ${diffHr} س`;
  return `منذ ${Math.round(diffHr / 24)} ي`;
}

function parseStoredPins(chatId: string): string[] {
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

export default function ChatConversation({
  chat,
  userId = null,
  isPinned = false,
  forwardTargets = [],
  onClose,
  onToggleMute,
  onTogglePin,
  onBlock,
}: {
  chat: ChatMeta;
  userId?: string | null;
  isPinned?: boolean;
  forwardTargets?: ForwardTarget[];
  onClose: () => void;
  onToggleMute: () => void;
  onTogglePin?: () => void;
  onBlock: () => void;
}) {
  const isLive = isSupabaseConfigured() && !!(chat.conversationId && userId);
  const {
    messages: liveRows,
    reactions: liveReactions,
    readByOthers,
    profiles: liveProfiles,
    loading: liveLoading,
  } = useLiveMessages(isLive ? (chat.conversationId ?? null) : null);

  const initialSeed = useMemo(() => buildSeedMessages(chat), [chat]);
  const [unreadAnchorId, setUnreadAnchorId] = useState<string | null>(
    () => initialSeed.unreadAnchorId,
  );

  const [localMsgs, setLocalMsgs] = useState<ChatMsg[]>(() => {
    const pendingReplies: ChatMsg[] = consumePendingQuickReplies(chat.id).map((r) => ({
      id: r.id,
      from: "me",
      text: r.text,
      ts: r.ts,
      status: r.status,
    }));

    try {
      const v2Raw = localStorage.getItem(msgsStorageKey(chat.id));
      if (v2Raw) {
        const parsed = JSON.parse(v2Raw) as ChatMsg[];
        let hydrated = parsed;
        if (hydrated.length > 0 && (chat.id === "c1" || chat.id === "c2")) {
          const linkSeed = initialSeed.messages.find((m) => m.id === `${chat.id}-link`);
          if (linkSeed && !hydrated.some((m) => m.id === linkSeed.id)) {
            hydrated = [...hydrated, linkSeed];
          }
        }
        return pendingReplies.length > 0 ? [...hydrated, ...pendingReplies] : hydrated;
      }

      const v1Raw = localStorage.getItem(legacyMsgsStorageKey(chat.id));
      if (v1Raw) {
        const legacy = JSON.parse(v1Raw) as ChatMsg[];
        const customSent = legacy.filter((m) => !m.id.startsWith(`${chat.id}-`) && m.text?.trim());
        if (customSent.length > 0) {
          return [...initialSeed.messages, ...customSent, ...pendingReplies];
        }
      }
    } catch {
      /* ignore storage errors */
    }
    return pendingReplies.length > 0
      ? [...initialSeed.messages, ...pendingReplies]
      : initialSeed.messages;
  });

  // Hydrate any offloaded media blobs from IndexedDB
  useEffect(() => {
    if (isLive) return;
    let alive = true;
    const hydrate = async () => {
      const updates: { id: string; imageDataUrl?: string; fileDataUrl?: string }[] = [];
      for (const m of localMsgs) {
        if (m.image?.mediaKey && !m.image.dataUrl) {
          const blobUrl = await loadMediaBlob(m.image.mediaKey);
          if (blobUrl) updates.push({ id: m.id, imageDataUrl: blobUrl });
        }
        if (m.file?.mediaKey && !m.file.dataUrl) {
          const blobUrl = await loadMediaBlob(m.file.mediaKey);
          if (blobUrl) updates.push({ id: m.id, fileDataUrl: blobUrl });
        }
      }
      if (!alive || updates.length === 0) return;
      const map = new Map(updates.map((u) => [u.id, u]));
      setLocalMsgs((prev) =>
        prev.map((m) => {
          const u = map.get(m.id);
          if (!u) return m;
          return {
            ...m,
            image: u.imageDataUrl && m.image ? { ...m.image, dataUrl: u.imageDataUrl } : m.image,
            file: u.fileDataUrl && m.file ? { ...m.file, dataUrl: u.fileDataUrl } : m.file,
          };
        }),
      );
    };
    void hydrate();
    return () => {
      alive = false;
    };
  }, [chat.id, isLive, localMsgs]);

  const [groupMeta, setGroupMeta] = useState<GroupMeta | null>(() => {
    if (!chat.isGroup) return null;
    return getOrInitGroupMeta(chat.id, {
      description: chat.description,
      joinPolicy: chat.joinPolicy ?? "direct",
      inviteCode: chat.inviteCode ?? generateInviteCode(chat.id),
      color: chat.color,
      emblem: chat.avatar,
      members: chat.members ?? DEFAULT_GROUP_MEMBERS,
    });
  });

  const [pinnedIds, setPinnedIds] = useState<string[]>(() => parseStoredPins(chat.id));
  const [pinCursor, setPinCursor] = useState(0);
  const [liveTranslations, setLiveTranslations] = useState<Record<string, string>>({});
  const [liveViewed, setLiveViewed] = useState<Record<string, boolean>>({});
  const [liveStarred, setLiveStarred] = useState<Record<string, boolean>>({});

  // Merge live Supabase messages or local fallback into unified ChatMsg[]
  const msgs = useMemo<ChatMsg[]>(() => {
    if (!isLive) {
      return localMsgs.map((m) => ({
        ...m,
        pinned: pinnedIds.includes(m.id) || m.pinned,
      }));
    }

    const rowMap = new Map(liveRows.map((r) => [r.id, r]));
    return liveRows.map((r) => {
      const fromMe = r.sender_id === userId;
      const senderProf = liveProfiles[r.sender_id];
      const reactMap: Record<string, ReactionEntry> = {};
      for (const lr of liveReactions) {
        if (lr.message_id !== r.id) continue;
        const cur = reactMap[lr.emoji] || { count: 0, mine: false };
        reactMap[lr.emoji] = {
          count: cur.count + 1,
          mine: cur.mine || lr.user_id === userId,
        };
      }
      const replyRow = r.reply_to_id ? rowMap.get(r.reply_to_id) : undefined;
      const hasOtherRead = [...readByOthers].some(
        (entry) => entry.startsWith(`${r.id}:`) && !entry.endsWith(`:${userId}`),
      );
      const senderName = fromMe ? undefined : senderProf?.display_name || "عضو";
      const hasMediaUrl = Boolean(r.media_url);
      const rawContent = r.content ?? "";
      const cleanText =
        hasMediaUrl && r.message_type === "image" && rawContent.startsWith("[صورة:")
          ? ""
          : rawContent;
      return {
        id: r.id,
        from: fromMe ? "me" : "them",
        senderName,
        senderAvatar: fromMe ? undefined : senderProf?.avatar_url || senderName?.[0] || "ع",
        text: cleanText,
        ts: new Date(r.created_at).getTime(),
        edited: !!r.is_edited,
        deleted: !!r.is_deleted,
        pinned: pinnedIds.includes(r.id),
        starred: !!liveStarred[r.id],
        status: fromMe ? (hasOtherRead ? "read" : "delivered") : undefined,
        reactions: reactMap,
        viewOnce: !!r.is_view_once,
        viewed: !!liveViewed[r.id],
        image:
          r.message_type === "image" && r.media_url
            ? { dataUrl: r.media_url, name: rawContent || "صورة" }
            : undefined,
        audio:
          r.message_type === "audio" && r.media_url
            ? {
                url: r.media_url,
                duration: 15,
                waveform: Array.from({ length: 24 }, (_, idx) => 0.25 + ((idx * 7) % 10) * 0.06),
              }
            : undefined,
        file:
          r.message_type === "file" && r.media_url
            ? {
                name: rawContent || "ملف",
                size: 0,
                mime: "application/octet-stream",
                dataUrl: r.media_url,
              }
            : undefined,
        replyTo: replyRow
          ? {
              id: replyRow.id,
              text: replyRow.is_deleted ? "تم حذف هذه الرسالة" : (replyRow.content ?? "مرفق"),
              from: replyRow.sender_id === userId ? "me" : "them",
            }
          : undefined,
        translation: liveTranslations[r.id],
      };
    });
  }, [
    isLive,
    liveProfiles,
    liveReactions,
    liveRows,
    liveStarred,
    liveTranslations,
    liveViewed,
    localMsgs,
    pinnedIds,
    readByOthers,
    userId,
  ]);

  const [text, setText] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [vaultTab, setVaultTab] = useState<VaultTab | null>(null);
  const [invitePickerOpen, setInvitePickerOpen] = useState(false);
  const [activeMsgId, setActiveMsgId] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<ChatMsg | null>(null);
  const [editingMsg, setEditingMsg] = useState<ChatMsg | null>(null);
  const [forwardMsg, setForwardMsg] = useState<ChatMsg | null>(null);
  const [viewOnceNext, setViewOnceNext] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  // Single mutually-exclusive bottom tray ("none" | "attach" | "emoji")
  const [activeTray, setActiveTray] = useState<ActiveTray>({ kind: "none" });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [pendingImage, setPendingImage] = useState<{
    dataUrl: string;
    width: number;
    height: number;
    name: string;
    caption: string;
    viewOnce: boolean;
  } | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; caption?: string } | null>(
    null,
  );
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [locationLabel, setLocationLabel] = useState("");
  const [locatingGps, setLocatingGps] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Slim header-morphed In-Chat Search state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchIdx, setSearchIdx] = useState(0);
  const [highlightMsgId, setHighlightMsgId] = useState<string | null>(null);

  // Scroll & Unread FAB state
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [unreadBelow, setUnreadBelow] = useState(0);
  const bodyRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const prevLenRef = useRef(msgs.length);
  const seenMsgIdsRef = useRef<Set<string> | null>(null);
  const justArrivedIdsRef = useRef<Set<string>>(new Set());

  // Typing presence for live chats (real-time via shared ref-counted typing room)
  const liveTypingNames = useConversationTyping(
    isLive ? (chat.conversationId ?? null) : null,
    userId,
  );
  const activeTypingLabel = buildTypingIndicatorText(liveTypingNames, !!chat.isGroup);
  const lastTypingBroadcastRef = useRef(0);
  const isLocallyTypingRef = useRef(false);
  const recPreviewUrlRef = useRef<string | null>(null);

  // Pro Audio Recorder state (pause/resume + pre-send listen preview + smart permissions)
  const [recState, setRecState] = useState<RecState>("idle");
  const [recSec, setRecSec] = useState(0);
  const [recLevels, setRecLevels] = useState<number[]>([]);
  const [recPreviewUrl, setRecPreviewUrl] = useState<string | null>(null);
  const [recPreviewDuration, setRecPreviewDuration] = useState(0);
  const [recPreviewWaveform, setRecPreviewWaveform] = useState<number[]>([]);
  const [recPreviewPlaying, setRecPreviewPlaying] = useState(false);
  const recPreviewAudioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recAudioCtxRef = useRef<AudioContext | null>(null);
  const recAnalyserRef = useRef<AnalyserNode | null>(null);
  const recRafRef = useRef<number | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const recSegmentStartRef = useRef<number>(0);
  const recAccumMsRef = useRef<number>(0);
  const recChunksRef = useRef<Blob[]>([]);
  const recLevelsRef = useRef<number[]>([]);
  const recActionAfterStopRef = useRef<"cancel" | "preview" | "send">("preview");

  const translateSrv = useServerFn(translateText);
  const [translating, setTranslating] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const showNotice = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Persist local messages cleanly (offload heavy images/files to IDB if localStorage overflows)
  useEffect(() => {
    if (isLive) return;
    const trimmed = localMsgs.slice(-100);
    try {
      localStorage.setItem(msgsStorageKey(chat.id), JSON.stringify(trimmed));
    } catch {
      try {
        const compact = trimmed.map((m) => ({
          ...m,
          image: m.image?.mediaKey ? { ...m.image, dataUrl: "" } : m.image,
          file: m.file?.mediaKey ? { ...m.file, dataUrl: undefined } : m.file,
        }));
        localStorage.setItem(msgsStorageKey(chat.id), JSON.stringify(compact));
      } catch {
        /* ignore storage errors */
      }
    }
  }, [localMsgs, chat.id, isLive]);

  useEffect(() => {
    try {
      if (pinnedIds.length > 0)
        localStorage.setItem(pinStorageKey(chat.id), JSON.stringify(pinnedIds));
      else localStorage.removeItem(pinStorageKey(chat.id));
    } catch {
      /* ignore storage errors */
    }
  }, [pinnedIds, chat.id]);

  // Mark incoming messages read on live conversations
  useEffect(() => {
    if (!isLive || !chat.conversationId || !userId || liveRows.length === 0) return;
    const incomingIds = liveRows
      .filter((r) => r.sender_id !== userId)
      .map((r) => r.id)
      .slice(-30);
    void markConversationRead(chat.conversationId, userId, incomingIds);
  }, [isLive, chat.conversationId, userId, liveRows]);

  // Broadcast helper with throttling on true and immediate dispatch on false
  const emitTyping = useCallback(
    (active: boolean) => {
      if (!isLive || !chat.conversationId || !userId) return;
      const myName = liveProfiles[userId]?.display_name || "عضو";
      if (!active) {
        if (!isLocallyTypingRef.current) return;
        isLocallyTypingRef.current = false;
        lastTypingBroadcastRef.current = 0;
        void sendTypingSignal(chat.conversationId, userId, myName, false);
        return;
      }
      const now = Date.now();
      if (!isLocallyTypingRef.current || now - lastTypingBroadcastRef.current > 1200) {
        isLocallyTypingRef.current = true;
        lastTypingBroadcastRef.current = now;
        void sendTypingSignal(chat.conversationId, userId, myName, true);
      }
    },
    [chat.conversationId, isLive, liveProfiles, userId],
  );

  useEffect(() => {
    return () => {
      emitTyping(false);
      if (recPreviewUrlRef.current) {
        URL.revokeObjectURL(recPreviewUrlRef.current);
        recPreviewUrlRef.current = null;
      }
    };
  }, [emitTyping]);

  // Track newly arrived messages after initial load so only fresh bubbles animate in
  useEffect(() => {
    seenMsgIdsRef.current = null;
    justArrivedIdsRef.current.clear();
  }, [chat.id]);

  if (seenMsgIdsRef.current === null && (!isLive || !liveLoading)) {
    seenMsgIdsRef.current = new Set(msgs.map((m) => m.id));
  } else if (seenMsgIdsRef.current !== null) {
    for (const m of msgs) {
      if (!seenMsgIdsRef.current.has(m.id)) {
        seenMsgIdsRef.current.add(m.id);
        justArrivedIdsRef.current.add(m.id);
      }
    }
  }

  useScrollLock(true);

  // Scroll handling & new-message FAB tracking
  useEffect(() => {
    const el = bodyRef.current;
    const added = msgs.length - prevLenRef.current;
    prevLenRef.current = msgs.length;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
    if ((added > 0 || activeTypingLabel) && (nearBottom || msgs[msgs.length - 1]?.from === "me")) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
      setUnreadBelow(0);
    } else if (added > 0) {
      setUnreadBelow((u) => u + added);
    }
  }, [msgs, activeTypingLabel]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "auto" });
  }, [chat.id]);

  const handleBodyScroll = () => {
    const el = bodyRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(dist > 140);
    if (dist <= 60) setUnreadBelow(0);
  };

  const scrollToMessage = useCallback((id: string) => {
    const el = msgRefs.current[id];
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightMsgId(id);
    window.setTimeout(() => setHighlightMsgId((cur) => (cur === id ? null : cur)), 1600);
  }, []);

  // In-chat text/file/location search matches
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return msgs
      .filter((m) => {
        if (m.kind === "system" || m.deleted) return false;
        return (
          m.text.toLowerCase().includes(q) ||
          (m.file?.name.toLowerCase().includes(q) ?? false) ||
          (m.location?.label.toLowerCase().includes(q) ?? false)
        );
      })
      .map((m) => m.id);
  }, [msgs, searchQuery]);

  useEffect(() => {
    setSearchIdx(0);
    if (searchMatches.length > 0) {
      scrollToMessage(searchMatches[0]);
    }
  }, [searchQuery, searchMatches, scrollToMessage]);

  const stepSearch = (delta: number) => {
    if (searchMatches.length === 0) return;
    const next = (searchIdx + delta + searchMatches.length) % searchMatches.length;
    setSearchIdx(next);
    scrollToMessage(searchMatches[next]);
  };

  // Multi-Pinned Messages resolution
  const activePinnedMessages = useMemo(
    () => msgs.filter((m) => (pinnedIds.includes(m.id) || m.pinned) && !m.deleted),
    [msgs, pinnedIds],
  );
  const safePinCursor =
    activePinnedMessages.length > 0 ? pinCursor % activePinnedMessages.length : 0;
  const currentPinnedMsg =
    activePinnedMessages.length > 0 ? activePinnedMessages[safePinCursor] : undefined;

  // Conversation stats & recent media for Rich Info Modal
  const mediaGalleryItems = useMemo(
    () => msgs.filter((m) => m.kind !== "system" && !m.deleted && m.image && !m.viewOnce),
    [msgs],
  );
  const linkTotalCount = useMemo(
    () =>
      msgs.reduce(
        (acc, m) => (m.kind !== "system" && !m.deleted ? acc + extractUrls(m.text).length : acc),
        0,
      ),
    [msgs],
  );
  const docTotalCount = useMemo(
    () =>
      msgs.filter(
        (m) => m.kind !== "system" && !m.deleted && Boolean(m.file || m.audio || m.location),
      ).length,
    [msgs],
  );
  const starredCount = useMemo(
    () => msgs.filter((m) => m.kind !== "system" && !m.deleted && m.starred).length,
    [msgs],
  );

  const appendSystemChip = useCallback(
    (chipText: string) => {
      if (isLive) return;
      setLocalMsgs((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: "system",
          from: "them",
          text: chipText,
          ts: Date.now(),
        },
      ]);
    },
    [isLive],
  );

  const updateGroupMetaState = useCallback(
    (updater: (current: GroupMeta) => GroupMeta) => {
      if (!chat.isGroup) return;
      setGroupMeta((prev) => {
        const base: GroupMeta = prev ?? {
          description: chat.description,
          joinPolicy: chat.joinPolicy ?? "direct",
          inviteCode: chat.inviteCode ?? generateInviteCode(chat.id),
          color: chat.color,
          emblem: chat.avatar,
          members: chat.members ?? DEFAULT_GROUP_MEMBERS,
          pendingRequests: [],
          initialized: true,
        };
        const next = updater(base);
        saveGroupMeta(chat.id, next);
        return next;
      });
    },
    [
      chat.avatar,
      chat.color,
      chat.description,
      chat.id,
      chat.inviteCode,
      chat.isGroup,
      chat.joinPolicy,
      chat.members,
    ],
  );

  const syncLiveGroupDescription = useCallback(
    async (desc: string, policy: GroupJoinPolicy, code: string) => {
      if (!isLive || !chat.conversationId) return;
      try {
        await supabase
          .from("chat_conversations")
          .update({ description: encodeGroupDescription(desc, policy, code) })
          .eq("id", chat.conversationId);
      } catch {
        /* ignore network hiccups */
      }
    },
    [chat.conversationId, isLive],
  );

  const toggleGroupPolicy = () => {
    if (!groupMeta) return;
    const nextPolicy: GroupJoinPolicy = groupMeta.joinPolicy === "approval" ? "direct" : "approval";
    updateGroupMetaState((cur) => ({ ...cur, joinPolicy: nextPolicy }));
    void syncLiveGroupDescription(groupMeta.description || "", nextPolicy, groupMeta.inviteCode);
    appendSystemChip(
      nextPolicy === "approval"
        ? "فعّل المشرف وضع «القبول الذكي» لطلبات الانضمام"
        : "تم تحويل الانضمام إلى «انضمام مباشر» عبر الرابط",
    );
    showNotice(nextPolicy === "approval" ? "تم تفعيل القبول الذكي" : "تم تفعيل الانضمام المباشر");
  };

  const regenerateGroupCode = () => {
    if (!groupMeta) return;
    const nextCode = generateInviteCode(chat.name || chat.id);
    updateGroupMetaState((cur) => ({ ...cur, inviteCode: nextCode }));
    void syncLiveGroupDescription(groupMeta.description || "", groupMeta.joinPolicy, nextCode);
    showNotice("تم تجديد رمز الدعوة بنجاح");
  };

  const copyGroupInvite = async (mode: "code" | "link") => {
    const code = groupMeta?.inviteCode || chat.inviteCode || generateInviteCode(chat.id);
    const value = mode === "link" ? buildGroupInviteUrl(code) : code;
    try {
      await navigator.clipboard.writeText(value);
      showNotice(mode === "link" ? "تم نسخ رابط الدعوة" : "تم نسخ رمز المجموعة");
    } catch {
      showNotice("تعذر النسخ إلى الحافظة");
    }
  };

  const handleApproveRequest = (req: GroupJoinRequest) => {
    updateGroupMetaState((cur) => {
      const members = cur.members ?? DEFAULT_GROUP_MEMBERS;
      const alreadyIn = members.some((m) => m.name === req.name);
      const nextMembers = alreadyIn
        ? members
        : [
            ...members,
            {
              name: req.name,
              avatar: req.avatar,
              color: getSenderPalette(req.name).bg,
            },
          ];
      return {
        ...cur,
        members: nextMembers,
        pendingRequests: (cur.pendingRequests ?? []).filter((r) => r.id !== req.id),
      };
    });
    appendSystemChip(`تم قبول طلب انضمام «${req.name}» إلى المجموعة`);
    showNotice(`تم قبول ${req.name} في المجموعة`);
  };

  const handleDeclineRequest = (req: GroupJoinRequest) => {
    updateGroupMetaState((cur) => ({
      ...cur,
      pendingRequests: (cur.pendingRequests ?? []).filter((r) => r.id !== req.id),
    }));
    showNotice(`تم رفض طلب ${req.name}`);
  };

  const handleInviteFriend = (friend: GroupMember) => {
    updateGroupMetaState((cur) => {
      const members = cur.members ?? DEFAULT_GROUP_MEMBERS;
      if (members.some((m) => m.name === friend.name)) return cur;
      return {
        ...cur,
        members: [...members, friend],
      };
    });
    appendSystemChip(`تمت إضافة «${friend.name}» إلى المجموعة`);
    showNotice(`تمت دعوة ${friend.name} إلى المجموعة`);
  };

  const sendOrSaveEdit = async () => {
    const t = text.trim();
    if (!t) return;

    if (editingMsg) {
      if (isLive) {
        try {
          await editTextMessage(editingMsg.id, t);
        } catch {
          showNotice("تعذر حفظ التعديل الآن");
          return;
        }
      } else {
        setLocalMsgs((prev) =>
          prev.map((m) => (m.id === editingMsg.id ? { ...m, text: t, edited: true } : m)),
        );
      }
      setEditingMsg(null);
      setText("");
      emitTyping(false);
      setActiveTray({ kind: "none" });
      return;
    }

    if (isLive && chat.conversationId && userId) {
      try {
        await sendTextMessage(chat.conversationId, userId, t, replyTo?.id, viewOnceNext);
      } catch {
        showNotice("تعذر إرسال الرسالة، حاول مجدداً");
        return;
      }
    } else {
      const m: ChatMsg = {
        id: Math.random().toString(36).slice(2),
        from: "me",
        text: t,
        ts: Date.now(),
        status: "delivered",
        viewOnce: viewOnceNext,
        replyTo: replyTo
          ? {
              id: replyTo.id,
              text: describeMessagePreview(replyTo),
              from: replyTo.from,
              senderName: replyTo.senderName,
            }
          : undefined,
      };
      setLocalMsgs((x) => [...x, m]);
    }

    playUiSound("send");
    emitTyping(false);
    setUnreadAnchorId(null);
    setText("");
    setReplyTo(null);
    setViewOnceNext(false);
    setActiveTray({ kind: "none" });
  };

  // Auto-expand WhatsApp-style smart composer smoothly up to 4 lines (112px)
  useEffect(() => {
    const ta = inputRef.current;
    if (!ta) return;
    ta.style.height = "40px";
    const measured = ta.scrollHeight;
    const nextHeight = text.length === 0 ? 40 : Math.min(112, Math.max(40, measured));
    ta.style.height = `${nextHeight}px`;
    ta.style.overflowY = measured > 112 ? "auto" : "hidden";
  }, [text]);

  const handleInputChange = (val: string) => {
    setText(val);
    emitTyping(Boolean(val.trim()));
  };

  // Attachments handlers
  const handlePickImageFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setActiveTray({ kind: "none" });
    try {
      const compressed = await compressImageToDataUrl(file);
      setPendingImage({
        dataUrl: compressed.dataUrl,
        width: compressed.width,
        height: compressed.height,
        name: file.name,
        caption: text.trim(),
        viewOnce: viewOnceNext,
      });
    } catch {
      showNotice("تعذر تجهيز الصورة المختارة");
    }
  };

  const sendPendingImage = async () => {
    if (!pendingImage) return;
    const msgId = `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const mediaKey = `img-blob-${chat.id}-${msgId}`;
    await saveMediaBlob(mediaKey, pendingImage.dataUrl);

    if (isLive && chat.conversationId && userId) {
      const label = pendingImage.caption
        ? `[صورة] ${pendingImage.caption}`
        : `[صورة: ${pendingImage.name}]`;
      try {
        await sendTextMessage(
          chat.conversationId,
          userId,
          label,
          replyTo?.id,
          pendingImage.viewOnce,
        );
      } catch {
        showNotice("تعذر إرسال الصورة للمحادثة المباشرة");
        return;
      }
    } else {
      const newMsg: ChatMsg = {
        id: msgId,
        from: "me",
        text: pendingImage.caption.trim(),
        ts: Date.now(),
        status: "delivered",
        viewOnce: pendingImage.viewOnce,
        image: {
          dataUrl: pendingImage.dataUrl,
          width: pendingImage.width,
          height: pendingImage.height,
          name: pendingImage.name,
          mediaKey,
        },
        replyTo: replyTo
          ? {
              id: replyTo.id,
              text: describeMessagePreview(replyTo),
              from: replyTo.from,
              senderName: replyTo.senderName,
            }
          : undefined,
      };
      setLocalMsgs((prev) => [...prev, newMsg]);
    }

    playUiSound("send");
    setPendingImage(null);
    setText("");
    setReplyTo(null);
    setViewOnceNext(false);
    setUnreadAnchorId(null);
  };

  const handlePickDocumentFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setActiveTray({ kind: "none" });
    if (file.size > 5 * 1024 * 1024) {
      showNotice("الحد الأقصى لحجم الملف 5 ميجابايت");
      return;
    }

    const msgId = `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const mediaKey = `file-blob-${chat.id}-${msgId}`;
    let dataUrl: string | undefined;
    if (file.size <= 1.2 * 1024 * 1024) {
      dataUrl = await new Promise<string | undefined>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => resolve(undefined);
        reader.readAsDataURL(file);
      });
      if (dataUrl) await saveMediaBlob(mediaKey, dataUrl);
    }

    if (isLive && chat.conversationId && userId) {
      try {
        await sendTextMessage(
          chat.conversationId,
          userId,
          `📎 ملف: ${file.name} (${formatFileSize(file.size)})`,
          replyTo?.id,
        );
      } catch {
        showNotice("تعذر إرسال الملف");
        return;
      }
    } else {
      const newMsg: ChatMsg = {
        id: msgId,
        from: "me",
        text: "",
        ts: Date.now(),
        status: "delivered",
        file: {
          name: file.name,
          size: file.size,
          mime: file.type || "application/octet-stream",
          dataUrl,
          mediaKey: dataUrl ? mediaKey : undefined,
        },
        replyTo: replyTo
          ? {
              id: replyTo.id,
              text: describeMessagePreview(replyTo),
              from: replyTo.from,
              senderName: replyTo.senderName,
            }
          : undefined,
      };
      setLocalMsgs((prev) => [...prev, newMsg]);
    }
    playUiSound("send");
    setReplyTo(null);
    setUnreadAnchorId(null);
    showNotice(`تم إرسال «${file.name}»`);
  };

  const sendLocationMessage = async (loc: ChatLocationAttachment) => {
    setLocationPickerOpen(false);
    setLocationLabel("");
    setActiveTray({ kind: "none" });

    if (isLive && chat.conversationId && userId) {
      try {
        await sendTextMessage(
          chat.conversationId,
          userId,
          `📍 ${loc.label} — https://www.google.com/maps?q=${loc.lat.toFixed(5)},${loc.lng.toFixed(5)}`,
          replyTo?.id,
        );
      } catch {
        showNotice("تعذر إرسال الموقع");
        return;
      }
    } else {
      const newMsg: ChatMsg = {
        id: `loc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        from: "me",
        text: "",
        ts: Date.now(),
        status: "delivered",
        location: loc,
        replyTo: replyTo
          ? {
              id: replyTo.id,
              text: describeMessagePreview(replyTo),
              from: replyTo.from,
              senderName: replyTo.senderName,
            }
          : undefined,
      };
      setLocalMsgs((prev) => [...prev, newMsg]);
    }
    playUiSound("send");
    setReplyTo(null);
    setUnreadAnchorId(null);
    showNotice("تمت مشاركة الموقع");
  };

  const handleShareLocation = () => {
    setActiveTray({ kind: "none" });
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setLocationPickerOpen(true);
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        void sendLocationMessage({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: "موقعي الحالي",
        });
      },
      () => {
        setLocatingGps(false);
        setLocationPickerOpen(true);
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60_000 },
    );
  };

  // Pro Audio Recorder Engine (with Pause / Resume / Preview)
  const stopAudioStreamCleanup = () => {
    if (recRafRef.current) cancelAnimationFrame(recRafRef.current);
    if (recTimerRef.current) clearInterval(recTimerRef.current);
    recRafRef.current = null;
    recTimerRef.current = null;
    recStreamRef.current?.getTracks().forEach((t) => t.stop());
    recStreamRef.current = null;
    recAudioCtxRef.current?.close().catch(() => {
      /* ignore close errors */
    });
    recAudioCtxRef.current = null;
    recAnalyserRef.current = null;
  };

  const resetPreviewState = () => {
    if (recPreviewAudioRef.current) {
      recPreviewAudioRef.current.pause();
      recPreviewAudioRef.current = null;
    }
    recPreviewUrlRef.current = null;
    setRecPreviewPlaying(false);
    setRecPreviewUrl(null);
    setRecPreviewDuration(0);
    setRecPreviewWaveform([]);
    setRecSec(0);
    setRecLevels([]);
    setRecState("idle");
  };

  const startWaveformLoop = (stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      recAudioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      recAnalyserRef.current = analyser;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (recorderRef.current?.state === "recording") {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sum += v * v;
          }
          const level = Math.min(1, Math.sqrt(sum / data.length) * 2.5);
          recLevelsRef.current.push(level);
          if (recLevelsRef.current.length > 60) recLevelsRef.current.shift();
          setRecLevels([...recLevelsRef.current]);
        }
        recRafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      /* ignore audio context failure */
    }
  };

  const finalizeAudioMessage = useCallback(
    (url: string, duration: number, waveform: number[]) => {
      const m: ChatMsg = {
        id: Math.random().toString(36).slice(2),
        from: "me",
        text: "",
        ts: Date.now(),
        status: "delivered",
        audio: {
          url,
          duration: Math.max(1, duration),
          waveform: waveform.length
            ? waveform
            : Array.from({ length: 24 }, () => 0.3 + Math.random() * 0.7),
        },
        replyTo: replyTo
          ? {
              id: replyTo.id,
              text: describeMessagePreview(replyTo),
              from: replyTo.from,
              senderName: replyTo.senderName,
            }
          : undefined,
      };
      playUiSound("send");
      setLocalMsgs((x) => [...x, m]);
      setReplyTo(null);
      setUnreadAnchorId(null);
    },
    [replyTo],
  );

  const startRecording = async () => {
    if (recState !== "idle") return;
    setMicError(null);
    setActiveTray({ kind: "none" });

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicError("المتصفح الحالي لا يدعم التسجيل الصوتي.");
      return;
    }

    try {
      if (navigator.permissions?.query) {
        const perm = await navigator.permissions
          .query({ name: "microphone" as PermissionName })
          .catch(() => null);
        if (perm?.state === "denied") {
          setMicError("صلاحية الميكروفون مرفوضة من إعدادات المتصفح — فعّل الإذن ثم أعد المحاولة.");
          return;
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recStreamRef.current = stream;
      const mr = new MediaRecorder(stream);
      recorderRef.current = mr;
      recChunksRef.current = [];
      recLevelsRef.current = [];
      recAccumMsRef.current = 0;
      recActionAfterStopRef.current = "preview";

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) recChunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const action = recActionAfterStopRef.current;
        const totalMs =
          recAccumMsRef.current +
          (mr.state !== "paused" ? Math.max(0, Date.now() - recSegmentStartRef.current) : 0);
        const duration = Math.min(60, Math.max(1, Math.round(totalMs / 1000)));
        const levels = recLevelsRef.current.slice();
        stopAudioStreamCleanup();

        if (action === "cancel" || recChunksRef.current.length === 0) {
          resetPreviewState();
          return;
        }

        const blob = new Blob(recChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        if (action === "send") {
          finalizeAudioMessage(url, duration, levels);
          resetPreviewState();
          return;
        }

        recPreviewUrlRef.current = url;
        setRecPreviewUrl(url);
        setRecPreviewDuration(duration);
        setRecPreviewWaveform(
          levels.length ? levels : Array.from({ length: 24 }, () => 0.35 + Math.random() * 0.55),
        );
        setRecState("preview");
      };

      mr.start();
      recSegmentStartRef.current = Date.now();
      setRecState("recording");
      setRecSec(0);

      startWaveformLoop(stream);

      recTimerRef.current = window.setInterval(() => {
        if (recorderRef.current?.state !== "recording") return;
        const elapsedMs = recAccumMsRef.current + (Date.now() - recSegmentStartRef.current);
        const sec = Math.floor(elapsedMs / 1000);
        setRecSec(sec);
        if (sec >= 60) {
          finishToPreview();
        }
      }, 200);
    } catch {
      setMicError("تعذر الوصول إلى الميكروفون. اسمح للمتصفح بالوصول ثم اضغط إعادة المحاولة.");
    }
  };

  const pauseOrResumeRecording = () => {
    const mr = recorderRef.current;
    if (!mr) return;
    if (mr.state === "recording") {
      recAccumMsRef.current += Date.now() - recSegmentStartRef.current;
      mr.pause();
      setRecState("paused");
    } else if (mr.state === "paused") {
      recSegmentStartRef.current = Date.now();
      mr.resume();
      setRecState("recording");
    }
  };

  const finishToPreview = () => {
    const mr = recorderRef.current;
    if (!mr || mr.state === "inactive") return;
    recActionAfterStopRef.current = "preview";
    if (mr.state === "paused") {
      recSegmentStartRef.current = Date.now();
    }
    mr.stop();
  };

  const sendDirectFromRecorder = () => {
    const mr = recorderRef.current;
    if (!mr || mr.state === "inactive") return;
    recActionAfterStopRef.current = "send";
    if (mr.state === "paused") {
      recSegmentStartRef.current = Date.now();
    }
    mr.stop();
  };

  const cancelRecording = () => {
    if (recState === "preview") {
      if (recPreviewUrl) URL.revokeObjectURL(recPreviewUrl);
      resetPreviewState();
      return;
    }
    const mr = recorderRef.current;
    if (!mr || mr.state === "inactive") {
      stopAudioStreamCleanup();
      resetPreviewState();
      return;
    }
    recActionAfterStopRef.current = "cancel";
    mr.stop();
  };

  const toggleRecPreviewPlayback = () => {
    if (!recPreviewUrl) return;
    if (!recPreviewAudioRef.current) {
      recPreviewAudioRef.current = new Audio(recPreviewUrl);
      recPreviewAudioRef.current.onended = () => setRecPreviewPlaying(false);
    }
    if (recPreviewPlaying) {
      recPreviewAudioRef.current.pause();
      setRecPreviewPlaying(false);
    } else {
      void recPreviewAudioRef.current.play();
      setRecPreviewPlaying(true);
    }
  };

  const sendPreviewedAudio = () => {
    if (!recPreviewUrl) return;
    if (recPreviewAudioRef.current) {
      recPreviewAudioRef.current.pause();
      recPreviewAudioRef.current = null;
    }
    finalizeAudioMessage(recPreviewUrl, recPreviewDuration, recPreviewWaveform);
    resetPreviewState();
  };

  const doTranslate = async (id: string, source: string) => {
    setTranslating(id);
    setActiveMsgId(null);
    try {
      const r = await translateSrv({ data: { text: source, target: "ar" } });
      if (isLive) {
        setLiveTranslations((prev) => ({ ...prev, [id]: r.translated }));
      } else {
        setLocalMsgs((x) => x.map((m) => (m.id === id ? { ...m, translation: r.translated } : m)));
      }
    } catch {
      showNotice("تعذر ترجمة الرسالة حالياً");
    } finally {
      setTranslating(null);
    }
  };

  const toggleReact = async (id: string, emoji: string) => {
    setActiveMsgId(null);
    setActiveTray({ kind: "none" });
    playUiSound("react");
    if (isLive && userId) {
      try {
        await toggleMessageReaction(id, userId, emoji);
      } catch {
        showNotice("تعذر تحديث التفاعل");
      }
      return;
    }

    setLocalMsgs((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const map = { ...getNormalizedReactions(m) };
        const wasMine = !!map[emoji]?.mine;

        Object.keys(map).forEach((key) => {
          if (map[key]?.mine && (wasMine ? key === emoji : key !== emoji)) {
            if (map[key].count <= 1) {
              delete map[key];
            } else {
              map[key] = { count: map[key].count - 1, mine: false };
            }
          }
        });

        if (!wasMine) {
          const cur = map[emoji];
          map[emoji] = { count: (cur?.count ?? 0) + 1, mine: true };
        }
        return { ...m, reaction: undefined, reactions: map };
      }),
    );
  };

  const toggleStarMsg = (msg: ChatMsg) => {
    setActiveMsgId(null);
    const nextVal = !msg.starred;
    if (isLive) {
      setLiveStarred((prev) => ({ ...prev, [msg.id]: nextVal }));
    } else {
      setLocalMsgs((prev) => prev.map((m) => (m.id === msg.id ? { ...m, starred: nextVal } : m)));
    }
    showNotice(nextVal ? "تمت إضافة الرسالة إلى المفضلة" : "تمت إزالة الرسالة من المفضلة");
  };

  const togglePinMsg = (msgId: string) => {
    setActiveMsgId(null);
    const exists = pinnedIds.includes(msgId);
    setPinnedIds((cur) => (exists ? cur.filter((id) => id !== msgId) : [...cur, msgId]));
    showNotice(exists ? "تم إلغاء تثبيت الرسالة" : "تم تثبيت الرسالة في المحادثة");
  };

  const handleCopy = async (msgText: string) => {
    setActiveMsgId(null);
    try {
      await navigator.clipboard.writeText(msgText);
      showNotice("تم نسخ الرسالة");
    } catch {
      showNotice("تعذر النسخ إلى الحافظة");
    }
  };

  const handleDeleteMsg = async (msg: ChatMsg) => {
    setActiveMsgId(null);
    if (isLive) {
      try {
        await softDeleteMessage(msg.id);
      } catch {
        showNotice("تعذر حذف الرسالة");
      }
    } else {
      setLocalMsgs((prev) =>
        prev.map((m) =>
          m.id === msg.id
            ? {
                ...m,
                deleted: true,
                text: "",
                image: undefined,
                file: undefined,
                location: undefined,
                reaction: undefined,
                reactions: {},
              }
            : m,
        ),
      );
    }
    setPinnedIds((cur) => cur.filter((id) => id !== msg.id));
  };

  const handleForwardTo = async (target: ForwardTarget) => {
    if (!forwardMsg) return;
    const forwardedContent = forwardMsg.text || describeMessagePreview(forwardMsg);
    const copiedMsg = forwardMsg;
    setForwardMsg(null);
    if (target.conversationId && userId) {
      try {
        await sendTextMessage(target.conversationId, userId, forwardedContent);
        showNotice(`تمت إعادة التوجيه إلى «${target.name}»`);
        return;
      } catch {
        showNotice("تعذر إعادة التوجيه");
        return;
      }
    }
    try {
      const existingRaw = localStorage.getItem(msgsStorageKey(target.id));
      const existing: ChatMsg[] = existingRaw ? (JSON.parse(existingRaw) as ChatMsg[]) : [];
      const newEntry: ChatMsg = {
        id: Math.random().toString(36).slice(2),
        from: "me",
        text: copiedMsg.text,
        image: copiedMsg.image,
        file: copiedMsg.file,
        location: copiedMsg.location,
        ts: Date.now(),
        status: "delivered",
        forwardedFrom: chat.name,
      };
      localStorage.setItem(
        msgsStorageKey(target.id),
        JSON.stringify([...existing, newEntry].slice(-100)),
      );
      showNotice(`تمت إعادة التوجيه إلى «${target.name}»`);
    } catch {
      showNotice("تعذر حفظ الرسالة المُعاد توجيهها");
    }
  };

  const markViewed = (id: string) => {
    if (isLive) {
      setLiveViewed((prev) => ({ ...prev, [id]: true }));
      return;
    }
    setLocalMsgs((x) => x.map((m) => (m.id === id ? { ...m, viewed: true } : m)));
  };

  const clearChat = () => {
    if (!isLive) {
      setLocalMsgs([]);
      try {
        localStorage.removeItem(msgsStorageKey(chat.id));
        localStorage.removeItem(legacyMsgsStorageKey(chat.id));
      } catch {
        /* ignore storage errors */
      }
    }
    setPinnedIds([]);
    setUnreadAnchorId(null);
    setConfirmClear(false);
    showNotice("تم مسح سجل المحادثة");
  };

  const fmt = (ts: number) =>
    new Date(ts).toLocaleTimeString("ar-EG", {
      hour: "numeric",
      minute: "2-digit",
    });

  const resolvedMembers = useMemo<GroupMember[]>(() => {
    if (isLive && Object.keys(liveProfiles).length > 0) {
      return Object.values(liveProfiles).map((p) => ({
        name: p.display_name,
        avatar: p.avatar_url || p.display_name[0] || "ع",
        role: p.id === userId ? "أنت" : p.is_online ? "متصل" : undefined,
        color: getSenderPalette(p.display_name).bg,
      }));
    }
    return groupMeta?.members ?? chat.members ?? DEFAULT_GROUP_MEMBERS;
  }, [chat.members, groupMeta?.members, isLive, liveProfiles, userId]);

  const inviteableFriends = useMemo(() => {
    const existingNames = new Set(resolvedMembers.map((m) => m.name));
    return DEFAULT_INVITE_FRIENDS.filter((f) => !existingNames.has(f.name));
  }, [resolvedMembers]);

  const pendingRequests = groupMeta?.pendingRequests ?? [];
  const activePolicy: GroupJoinPolicy = groupMeta?.joinPolicy ?? chat.joinPolicy ?? "direct";
  const activeInviteCode = groupMeta?.inviteCode ?? chat.inviteCode ?? "";
  const isGroupAdmin = chat.isAdmin !== false;

  const statusText = activeTypingLabel
    ? activeTypingLabel
    : chat.isGroup
      ? `${resolvedMembers.length} أعضاء · ${activePolicy === "approval" ? "قبول ذكي" : "مفتوحة"}`
      : chat.online
        ? "متصل الآن"
        : "آخر ظهور قريباً";

  const activeMsg = activeMsgId ? (msgs.find((m) => m.id === activeMsgId) ?? null) : null;
  const activeMsgReactions = activeMsg ? getNormalizedReactions(activeMsg) : {};
  const activeMsgPinned = activeMsg
    ? pinnedIds.includes(activeMsg.id) || !!activeMsg.pinned
    : false;

  const draftUrl = !editingMsg ? extractUrls(text)[0] : undefined;

  const handleEmojiPicked = (emoji: string) => {
    if (activeTray.kind !== "emoji") return;
    if (activeTray.target === "composer") {
      setText((prev) => prev + emoji);
      inputRef.current?.focus();
    } else {
      void toggleReact(activeTray.target, emoji);
      setActiveTray({ kind: "none" });
    }
  };

  return (
    <div className="ogc-root" dir="rtl">
      {/* Hidden File Inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="ogc-hidden-input"
        onChange={(e) => void handlePickImageFile(e)}
        aria-hidden="true"
      />
      <input
        ref={fileInputRef}
        type="file"
        className="ogc-hidden-input"
        onChange={(e) => void handlePickDocumentFile(e)}
        aria-hidden="true"
      />

      {/* Top Bar — morphs smoothly into a single-row slim Search Bar when searchOpen is true */}
      <header className={`ogc-head ${searchOpen ? "searching" : ""}`}>
        {searchOpen ? (
          <div className="ogc-head-search-row" role="search">
            <button
              type="button"
              className="ogc-back"
              onClick={() => {
                setSearchOpen(false);
                setSearchQuery("");
              }}
              aria-label="إغلاق البحث"
            >
              <ArrowRight size={20} />
            </button>
            <div className="ogc-search-input-wrap">
              <Search size={15} className="ogc-search-bar-icon" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    stepSearch(e.shiftKey ? -1 : 1);
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    setSearchOpen(false);
                    setSearchQuery("");
                  }
                }}
                placeholder="ابحث في المحادثة..."
                aria-label="البحث في المحادثة"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="ogc-search-clear-btn"
                  onClick={() => setSearchQuery("")}
                  aria-label="مسح النص"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            {searchQuery.trim() && (
              <span className="ogc-search-count">
                {searchMatches.length > 0 ? `${searchIdx + 1}/${searchMatches.length}` : "لا نتائج"}
              </span>
            )}
            <button
              type="button"
              className="ogc-search-nav"
              onClick={() => stepSearch(-1)}
              disabled={searchMatches.length === 0}
              aria-label="النتيجة السابقة"
            >
              <ChevronUp size={16} />
            </button>
            <button
              type="button"
              className="ogc-search-nav"
              onClick={() => stepSearch(1)}
              disabled={searchMatches.length === 0}
              aria-label="النتيجة التالية"
            >
              <ChevronDown size={16} />
            </button>
          </div>
        ) : (
          <>
            <button type="button" className="ogc-back" onClick={onClose} aria-label="رجوع">
              <ArrowRight size={20} />
            </button>

            <button
              type="button"
              className="ogc-head-user"
              onClick={() => {
                setActiveTray({ kind: "none" });
                setProfileOpen(true);
              }}
            >
              <div
                className={`ogc-avatar ${chat.online ? "online" : ""}`}
                style={chat.color ? { background: chat.color } : undefined}
              >
                {chat.avatar}
              </div>
              <div className="ogc-head-meta">
                <div className="ogc-head-name">
                  <span>{chat.name}</span>
                  {isPinned && <Pin size={12} className="ogc-pin-icon" aria-label="مثبّتة" />}
                  {chat.muted && (
                    <BellOff size={12} className="ogc-muted-icon" aria-label="مكتومة" />
                  )}
                </div>
                <div className={`ogc-head-status ${activeTypingLabel ? "typing" : ""}`}>
                  {statusText}
                </div>
              </div>
            </button>

            <button
              type="button"
              className="ogc-head-action"
              onClick={() => {
                setActiveTray({ kind: "none" });
                setSearchOpen(true);
                setTimeout(() => searchInputRef.current?.focus(), 60);
              }}
              aria-label="بحث في المحادثة"
            >
              <Search size={18} />
            </button>

            <button
              type="button"
              className={`ogc-more ${profileOpen ? "active" : ""}`}
              onClick={() => {
                setActiveTray({ kind: "none" });
                setProfileOpen(true);
              }}
              aria-label={chat.isGroup ? "تفاصيل المجموعة" : "تفاصيل المحادثة"}
              aria-expanded={profileOpen}
            >
              <MoreVertical size={18} />
              {chat.isGroup && isGroupAdmin && pendingRequests.length > 0 && (
                <span
                  className="ogc-more-dot"
                  aria-label={`${pendingRequests.length} طلب انضمام`}
                />
              )}
            </button>
          </>
        )}
      </header>

      {/* Admin Smart Approval Pending Requests Banner */}
      {chat.isGroup && isGroupAdmin && pendingRequests.length > 0 && (
        <button type="button" className="ogc-pending-banner" onClick={() => setProfileOpen(true)}>
          <UserCheck size={15} className="ogc-pending-ico" />
          <span className="ogc-pending-txt">
            {pendingRequests.length === 1
              ? `طلب انضمام جديد من «${pendingRequests[0].name}» بانتظار موافقتك`
              : `${pendingRequests.length} طلبات انضمام جديدة بانتظار موافقة المشرف`}
          </span>
          <span className="ogc-pending-cta">مراجعة</span>
        </button>
      )}

      {/* Multi-Pinned Messages Banner (Telegram-style Segmented Bars) */}
      {currentPinnedMsg && (
        <div
          className="ogc-pinned-banner"
          onClick={() => {
            scrollToMessage(currentPinnedMsg.id);
            if (activePinnedMessages.length > 1) {
              setPinCursor((c) => (c + 1) % activePinnedMessages.length);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              scrollToMessage(currentPinnedMsg.id);
              if (activePinnedMessages.length > 1) {
                setPinCursor((c) => (c + 1) % activePinnedMessages.length);
              }
            }
          }}
          role="button"
          tabIndex={0}
        >
          {activePinnedMessages.length > 1 && (
            <span className="ogc-pinned-bars" aria-hidden="true">
              {activePinnedMessages.slice(0, 6).map((pm, idx) => (
                <span
                  key={pm.id}
                  className={`ogc-pinned-seg ${idx === safePinCursor % 6 ? "active" : ""}`}
                />
              ))}
            </span>
          )}
          <Pin size={14} className="ogc-pinned-ico" />
          <div className="ogc-pinned-body">
            <strong>
              <span>رسالة مثبّتة</span>
              {activePinnedMessages.length > 1 && (
                <span className="ogc-pinned-count">
                  {safePinCursor + 1}/{activePinnedMessages.length}
                </span>
              )}
            </strong>
            <span>{describeMessagePreview(currentPinnedMsg)}</span>
          </div>
          <button
            type="button"
            className="ogc-pinned-unpin"
            onClick={(e) => {
              e.stopPropagation();
              setPinnedIds((cur) => cur.filter((id) => id !== currentPinnedMsg.id));
              showNotice("تم إلغاء تثبيت الرسالة");
            }}
            aria-label="إلغاء تثبيت الرسالة"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Messages Body */}
      <div className="ogc-body" ref={bodyRef} onScroll={handleBodyScroll}>
        {isLive && liveLoading && msgs.length === 0 ? (
          <div className="ogc-empty">جاري تحميل المحادثة...</div>
        ) : msgs.length === 0 ? (
          <div className="ogc-empty">لا توجد رسائل بعد — ابدأ المحادثة.</div>
        ) : (
          msgs.map((m, idx) => {
            const prev = idx > 0 ? msgs[idx - 1] : null;
            const next = idx < msgs.length - 1 ? msgs[idx + 1] : null;

            const dayCur = new Date(m.ts).toDateString();
            const dayPrev = prev ? new Date(prev.ts).toDateString() : null;
            const showDate = dayCur !== dayPrev;
            const showUnreadSep = unreadAnchorId === m.id;

            if (m.kind === "system") {
              return (
                <Fragment key={m.id}>
                  {showDate && (
                    <div className="ogc-date-sep">
                      <span>{getDateChipLabel(m.ts)}</span>
                    </div>
                  )}
                  <div className="ogc-system-chip" role="note">
                    <span>{m.text}</span>
                  </div>
                </Fragment>
              );
            }

            const sameSenderPrev =
              !showDate &&
              !showUnreadSep &&
              prev !== null &&
              prev.kind !== "system" &&
              prev.from === m.from &&
              (!chat.isGroup || prev.senderName === m.senderName) &&
              m.ts - prev.ts < 180_000;

            const nextUnreadBreak = next ? unreadAnchorId === next.id : false;
            const nextSameDay = next ? new Date(next.ts).toDateString() === dayCur : false;
            const sameSenderNext =
              nextSameDay &&
              !nextUnreadBreak &&
              next !== null &&
              next.kind !== "system" &&
              next.from === m.from &&
              (!chat.isGroup || next.senderName === m.senderName) &&
              next.ts - m.ts < 180_000;

            const posClass = sameSenderPrev
              ? sameSenderNext
                ? "group-mid"
                : "group-last"
              : sameSenderNext
                ? "group-first"
                : "group-single";

            const senderPalette = getSenderPalette(
              m.senderName || chat.name,
              m.senderColor || chat.color,
            );

            return (
              <Fragment key={m.id}>
                {showDate && (
                  <div className="ogc-date-sep">
                    <span>{getDateChipLabel(m.ts)}</span>
                  </div>
                )}
                {showUnreadSep && (
                  <div className="ogc-unread-sep">
                    <span>رسائل غير مقروءة</span>
                  </div>
                )}
                <MessageRow
                  refCallback={(el) => {
                    msgRefs.current[m.id] = el;
                  }}
                  msg={m}
                  isNew={justArrivedIdsRef.current.has(m.id)}
                  isGroup={!!chat.isGroup}
                  posClass={posClass}
                  senderPalette={senderPalette}
                  searchQuery={searchQuery}
                  highlighted={highlightMsgId === m.id}
                  fmt={fmt}
                  onOpenActions={() => setActiveMsgId(m.id)}
                  onOpenProfile={() => setProfileOpen(true)}
                  onOpenImage={(src, caption) => setLightboxImage({ src, caption })}
                  onReply={() => {
                    setEditingMsg(null);
                    setReplyTo(m);
                    inputRef.current?.focus();
                  }}
                  onJumpReply={(targetId) => scrollToMessage(targetId)}
                  onView={() => markViewed(m.id)}
                  onToggleReaction={(emoji) => void toggleReact(m.id, emoji)}
                  translating={translating === m.id}
                />
              </Fragment>
            );
          })
        )}

        {activeTypingLabel && (
          <div
            className="ogc-msg-wrap them group-single ogc-typing-wrap"
            role="status"
            aria-live="polite"
          >
            <div className="ogc-msg-col">
              <div className="ogc-msg ogc-typing-bubble">
                {chat.isGroup && <span className="ogc-typing-who">{activeTypingLabel}</span>}
                <div className="ogc-typing-dots" aria-label={activeTypingLabel}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Scroll-to-Bottom FAB */}
      {showScrollBtn && (
        <button
          type="button"
          className={`ogc-scroll-fab ${unreadBelow > 0 ? "has-unread" : ""}`}
          onClick={() => {
            endRef.current?.scrollIntoView({ behavior: "smooth" });
            setUnreadBelow(0);
          }}
          aria-label="الانتقال إلى أحدث رسالة"
        >
          <ChevronDown size={20} />
          {unreadBelow > 0 && (
            <span className="ogc-scroll-badge">{unreadBelow > 99 ? "99+" : unreadBelow}</span>
          )}
        </button>
      )}

      {/* Single Non-Stacking Contextual Slot Above Composer */}
      {micError ? (
        <div className="ogc-reply-bar ogc-error-bar" role="status">
          <span>{micError}</span>
          <button type="button" className="ogc-retry-mic-btn" onClick={() => void startRecording()}>
            إعادة المحاولة
          </button>
          <button type="button" onClick={() => setMicError(null)} aria-label="إغلاق">
            <X size={15} />
          </button>
        </div>
      ) : locatingGps ? (
        <div className="ogc-reply-bar" role="status">
          <MapPin size={15} />
          <span>جاري تحديد موقعك الحالي بأمان...</span>
        </div>
      ) : (replyTo || editingMsg) && recState === "idle" ? (
        <div className="ogc-reply-bar">
          {editingMsg ? <Edit3 size={15} /> : <Reply size={15} />}
          <div className="ogc-reply-text">
            <strong>
              {editingMsg
                ? "تعديل الرسالة"
                : `رد على ${replyTo!.from === "me" ? "نفسك" : replyTo!.senderName || chat.name}`}
            </strong>
            <span>{describeMessagePreview(editingMsg || replyTo)}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setReplyTo(null);
              if (editingMsg) {
                setEditingMsg(null);
                setText("");
              }
            }}
            aria-label="إلغاء"
          >
            <X size={16} />
          </button>
        </div>
      ) : draftUrl && recState === "idle" ? (
        <div className="ogc-draft-link-preview" aria-label="معاينة الرابط قبل الإرسال">
          <LinkPreviewCard url={draftUrl} />
        </div>
      ) : null}

      {/* Attachment & Smart Tools Tray (Above Composer) */}
      {activeTray.kind === "attach" && recState === "idle" && (
        <div
          className="ogc-attach-tray"
          role="region"
          aria-label="إرفاق وسائط وموقع وخيارات الرسالة"
        >
          <button
            type="button"
            className="ogc-attach-tile img"
            onClick={() => imageInputRef.current?.click()}
          >
            <span className="ogc-attach-ico">
              <ImageIcon size={17} />
            </span>
            <span>صورة</span>
          </button>
          <button
            type="button"
            className="ogc-attach-tile doc"
            onClick={() => fileInputRef.current?.click()}
          >
            <span className="ogc-attach-ico">
              <FileText size={17} />
            </span>
            <span>ملف / مستند</span>
          </button>
          <button type="button" className="ogc-attach-tile loc" onClick={handleShareLocation}>
            <span className="ogc-attach-ico">
              <MapPin size={17} />
            </span>
            <span>الموقع</span>
          </button>
          <button
            type="button"
            className={`ogc-attach-tile vo ${viewOnceNext ? "is-on" : ""}`}
            onClick={() => {
              const next = !viewOnceNext;
              setViewOnceNext(next);
              setActiveTray({ kind: "none" });
              showNotice(
                next ? "تم تفعيل وضع العرض لمرة واحدة (1×)" : "تم إلغاء وضع العرض لمرة واحدة",
              );
            }}
          >
            <span className="ogc-attach-ico">
              {viewOnceNext ? <Eye size={17} /> : <EyeOff size={17} />}
            </span>
            <span>{viewOnceNext ? "إلغاء 1×" : "مرة واحدة 1×"}</span>
          </button>
        </div>
      )}

      {/* Unified WhatsApp-Style Smart Composer */}
      <div
        className={`ogc-composer ${
          activeTray.kind === "emoji" && recState === "idle" ? "tray-open" : ""
        }`}
      >
        {recState === "recording" || recState === "paused" ? (
          <div className="ogc-recording">
            <button
              type="button"
              className="ogc-rec-cancel"
              onClick={cancelRecording}
              aria-label="حذف التسجيل"
            >
              <Trash2 size={17} />
            </button>
            <button
              type="button"
              className="ogc-rec-pause"
              onClick={pauseOrResumeRecording}
              aria-label={recState === "paused" ? "استئناف التسجيل" : "إيقاف مؤقت"}
            >
              {recState === "paused" ? <Play size={17} /> : <Pause size={17} />}
            </button>
            <div className="ogc-rec-wave">
              {recLevels.slice(-36).map((l, i) => (
                <span key={i} style={{ height: `${Math.max(6, l * 34)}px` }} />
              ))}
            </div>
            <div className="ogc-rec-time">
              <span className={`ogc-rec-dot ${recState === "paused" ? "paused" : ""}`} />
              {formatDurationClock(recSec)} / 1:00
            </div>
            <button
              type="button"
              className="ogc-rec-preview-btn"
              onClick={finishToPreview}
              aria-label="معاينة قبل الإرسال"
              title="استماع قبل الإرسال"
            >
              <Square size={15} />
            </button>
            <button
              type="button"
              className="ogc-rec-stop"
              onClick={sendDirectFromRecorder}
              aria-label="إرسال فوري"
            >
              <Send size={16} />
            </button>
          </div>
        ) : recState === "preview" ? (
          <div className="ogc-recording preview">
            <button
              type="button"
              className="ogc-rec-cancel"
              onClick={cancelRecording}
              aria-label="حذف التسجيل"
            >
              <Trash2 size={17} />
            </button>
            <button
              type="button"
              className="ogc-rec-pause"
              onClick={toggleRecPreviewPlayback}
              aria-label={recPreviewPlaying ? "إيقاف الاستماع" : "استماع للتسجيل"}
            >
              {recPreviewPlaying ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <div className="ogc-rec-wave">
              {recPreviewWaveform.slice(-36).map((l, i) => (
                <span key={i} style={{ height: `${Math.max(6, l * 28)}px` }} />
              ))}
            </div>
            <div className="ogc-rec-time ready">{formatDurationClock(recPreviewDuration)}</div>
            <button
              type="button"
              className="ogc-rec-stop"
              onClick={sendPreviewedAudio}
              aria-label="إرسال الرسالة الصوتية"
            >
              <Send size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className={`ogc-composer-capsule ${text.trim().length > 0 ? "is-typing" : ""}`}>
              <button
                type="button"
                className={`ogc-cap-btn ${
                  activeTray.kind === "emoji" && activeTray.target === "composer" ? "on" : ""
                }`}
                onClick={() =>
                  setActiveTray((cur) =>
                    cur.kind === "emoji" && cur.target === "composer"
                      ? { kind: "none" }
                      : { kind: "emoji", target: "composer" },
                  )
                }
                aria-label="إيموجي"
              >
                <Smile size={20} />
              </button>

              <textarea
                ref={inputRef}
                rows={1}
                value={text}
                enterKeyHint={
                  typeof window !== "undefined" &&
                  (window.matchMedia?.("(pointer: coarse)")?.matches || window.innerWidth < 768)
                    ? "enter"
                    : "send"
                }
                onFocus={() => {
                  if (activeTray.kind !== "none") setActiveTray({ kind: "none" });
                }}
                onBlur={() => emitTyping(false)}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={(e) => {
                  // WhatsApp standard: mobile soft keyboard Return inserts newline; Send button sends
                  const isMobileTouch =
                    typeof window !== "undefined" &&
                    (window.matchMedia?.("(pointer: coarse)")?.matches || window.innerWidth < 768);
                  if (e.key === "Enter" && !e.shiftKey && !isMobileTouch) {
                    e.preventDefault();
                    void sendOrSaveEdit();
                  }
                }}
                placeholder={
                  editingMsg ? "عدّل رسالتك..." : viewOnceNext ? "رسالة سرية (1×)..." : "رسالة..."
                }
              />

              {viewOnceNext && (
                <button
                  type="button"
                  className="ogc-vo-active-pill"
                  onClick={() => setViewOnceNext(false)}
                  aria-label="إلغاء العرض لمرة واحدة"
                  title="اضغط لإلغاء وضع 1×"
                >
                  1×
                </button>
              )}

              <button
                type="button"
                className={`ogc-cap-btn ogc-attach-trigger ${
                  activeTray.kind === "attach" ? "on" : ""
                } ${text.trim().length > 0 && !editingMsg && activeTray.kind !== "attach" ? "is-tucked" : ""}`}
                onClick={() =>
                  setActiveTray((cur) =>
                    cur.kind === "attach" ? { kind: "none" } : { kind: "attach" },
                  )
                }
                aria-label="إرفاق وسائط ومستندات وموقع"
              >
                <Plus size={20} />
              </button>
            </div>

            {text.trim() || editingMsg ? (
              <button
                type="button"
                className="ogc-send"
                onClick={() => void sendOrSaveEdit()}
                aria-label="إرسال"
              >
                {editingMsg ? <Check size={17} /> : <Send size={16} />}
              </button>
            ) : (
              <button
                type="button"
                className="ogc-mic"
                onClick={() => void startRecording()}
                aria-label="تسجيل صوتي"
                title="تسجيل حتى 60 ثانية"
              >
                <Mic size={17} />
              </button>
            )}
          </>
        )}
      </div>

      {/* Emoji Library Docked Beneath Composer */}
      {activeTray.kind === "emoji" && recState === "idle" && (
        <EmojiPickerPanel
          title={activeTray.target === "composer" ? "مكتبة الإيموجي" : "اختر تفاعلاً للرسالة"}
          onSelect={handleEmojiPicked}
          onClose={() => setActiveTray({ kind: "none" })}
        />
      )}

      {/* Pending Image Caption & View-Once Preview Modal */}
      {pendingImage && (
        <div className="ogc-confirm-backdrop" onClick={() => setPendingImage(null)}>
          <div
            className="ogc-forward-modal ogc-media-preview-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="معاينة الصورة قبل الإرسال"
          >
            <div className="ogc-forward-head">
              <span>إرسال صورة</span>
              <button type="button" onClick={() => setPendingImage(null)} aria-label="إلغاء">
                <X size={18} />
              </button>
            </div>
            <div className="ogc-media-preview-box">
              <img src={pendingImage.dataUrl} alt={pendingImage.name} />
            </div>
            <div className="ogc-media-preview-controls">
              <input
                type="text"
                className="ogc-media-caption-input"
                value={pendingImage.caption}
                onChange={(e) =>
                  setPendingImage((cur) => (cur ? { ...cur, caption: e.target.value } : cur))
                }
                placeholder="أضف تعليقاً للصورة (اختياري)..."
              />
              <button
                type="button"
                className={`ogc-vo-chip ${pendingImage.viewOnce ? "on" : ""}`}
                onClick={() =>
                  setPendingImage((cur) => (cur ? { ...cur, viewOnce: !cur.viewOnce } : cur))
                }
                title="تُعرض مرة واحدة فقط"
              >
                {pendingImage.viewOnce ? <Eye size={16} /> : <EyeOff size={16} />}
                <span>1×</span>
              </button>
              <button
                type="button"
                className="ogc-send"
                onClick={() => void sendPendingImage()}
                aria-label="إرسال الصورة"
              >
                <Send size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Location Manual Fallback Modal */}
      {locationPickerOpen && (
        <div className="ogc-confirm-backdrop" onClick={() => setLocationPickerOpen(false)}>
          <div
            className="ogc-forward-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="مشاركة الموقع"
          >
            <div className="ogc-forward-head">
              <span>مشاركة الموقع</span>
              <button type="button" onClick={() => setLocationPickerOpen(false)} aria-label="إغلاق">
                <X size={18} />
              </button>
            </div>
            <p className="ogc-loc-hint">
              تعذر قراءة GPS تلقائياً من المتصفح. يمكنك اختيار نقطة التقاء مقترحة أو كتابة وصف
              للموقع:
            </p>
            <input
              type="text"
              className="ogc-media-caption-input"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              placeholder="مثال: مقهى أكيهابارا — الدور الثاني"
            />
            <div className="ogc-loc-presets">
              <button
                type="button"
                onClick={() =>
                  void sendLocationMessage({
                    lat: 24.7136,
                    lng: 46.6753,
                    label: locationLabel.trim() || "الرياض — نقطة التقاء الأعضاء",
                  })
                }
              >
                <MapPin size={15} />
                <span>{locationLabel.trim() || "إرسال كموقع مخصص (الرياض)"}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void sendLocationMessage({
                    lat: 35.7023,
                    lng: 139.7745,
                    label: locationLabel.trim() || "أكيهابارا — طوكيو",
                  })
                }
              >
                <MapPin size={15} />
                <span>أكيهابارا — طوكيو</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Image Viewer */}
      {lightboxImage && (
        <div className="ogc-confirm-backdrop" onClick={() => setLightboxImage(null)}>
          <div
            className="ogc-lightbox-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="عرض الصورة"
          >
            <div className="ogc-lightbox-top">
              <span>{lightboxImage.caption || "صورة مشاركة"}</span>
              <button
                type="button"
                className="ogc-lightbox-x"
                onClick={() => setLightboxImage(null)}
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>
            <img src={lightboxImage.src} alt={lightboxImage.caption || "صورة"} />
          </div>
        </div>
      )}

      {/* Smart Contextual Message Action Popover / Sheet */}
      {activeMsg && (
        <>
          <div className="ogc-sheet-backdrop" onClick={() => setActiveMsgId(null)} />
          <div className="ogc-action-sheet" role="dialog" aria-label="خيارات الرسالة">
            <div className="ogc-sheet-grab" aria-hidden="true" />
            <div className="ogc-sheet-preview">
              <div className="ogc-sheet-preview-meta">
                <strong>
                  {activeMsg.from === "me" ? "رسالتك" : activeMsg.senderName || chat.name}
                </strong>
                <span>{fmt(activeMsg.ts)}</span>
              </div>
              <p>{describeMessagePreview(activeMsg)}</p>
            </div>

            {!activeMsg.deleted && (
              <div className="ogc-sheet-reacts">
                {REACTIONS.map((em) => {
                  const isMine = !!activeMsgReactions[em]?.mine;
                  return (
                    <button
                      key={em}
                      type="button"
                      className={isMine ? "selected" : undefined}
                      onClick={() => void toggleReact(activeMsg.id, em)}
                      aria-label={`تفاعل ${em}`}
                    >
                      {em}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="ogc-sheet-react-more"
                  onClick={() => {
                    const id = activeMsg.id;
                    setActiveMsgId(null);
                    setActiveTray({ kind: "emoji", target: id });
                  }}
                  aria-label="المزيد من الإيموجي"
                >
                  <Plus size={18} />
                </button>
              </div>
            )}

            <div className="ogc-sheet-list">
              {!activeMsg.deleted && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingMsg(null);
                    setReplyTo(activeMsg);
                    setActiveMsgId(null);
                    inputRef.current?.focus();
                  }}
                >
                  <Reply size={16} />
                  <span>رد على الرسالة</span>
                </button>
              )}

              {activeMsg.text && !activeMsg.deleted && (
                <button type="button" onClick={() => void handleCopy(activeMsg.text)}>
                  <Copy size={16} />
                  <span>نسخ النص</span>
                </button>
              )}

              {!activeMsg.deleted && (
                <button type="button" onClick={() => toggleStarMsg(activeMsg)}>
                  <Star
                    size={16}
                    color={activeMsg.starred ? "var(--otk-gold-ink, #FFE66D)" : "currentColor"}
                    fill={activeMsg.starred ? "var(--otk-gold-ink, #FFE66D)" : "none"}
                  />
                  <span>{activeMsg.starred ? "إزالة من المفضلة" : "تمييز بنجمة"}</span>
                </button>
              )}

              {!activeMsg.deleted && forwardTargets.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setForwardMsg(activeMsg);
                    setActiveMsgId(null);
                  }}
                >
                  <Forward size={16} />
                  <span>إعادة توجيه</span>
                </button>
              )}

              {activeMsg.from === "me" &&
                activeMsg.text &&
                !activeMsg.audio &&
                !activeMsg.image &&
                !activeMsg.deleted && (
                  <button
                    type="button"
                    onClick={() => {
                      setReplyTo(null);
                      setEditingMsg(activeMsg);
                      setText(activeMsg.text);
                      setActiveMsgId(null);
                      setTimeout(() => inputRef.current?.focus(), 40);
                    }}
                  >
                    <Edit3 size={16} />
                    <span>تعديل الرسالة</span>
                  </button>
                )}

              {!activeMsg.deleted && (
                <button type="button" onClick={() => togglePinMsg(activeMsg.id)}>
                  {activeMsgPinned ? <PinOff size={16} /> : <Pin size={16} />}
                  <span>{activeMsgPinned ? "إلغاء تثبيت الرسالة" : "تثبيت في المحادثة"}</span>
                </button>
              )}

              {activeMsg.text && !activeMsg.audio && !activeMsg.deleted && (
                <button
                  type="button"
                  onClick={() => void doTranslate(activeMsg.id, activeMsg.text)}
                >
                  <Languages size={16} />
                  <span>ترجمة للعربية</span>
                </button>
              )}

              {!activeMsg.deleted && (
                <button
                  type="button"
                  className="danger"
                  onClick={() => void handleDeleteMsg(activeMsg)}
                >
                  <Trash2 size={16} />
                  <span>حذف الرسالة</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* Forward Target Modal */}
      <ChatForwardModal
        forwardMsg={forwardMsg}
        forwardTargets={forwardTargets}
        onClose={() => setForwardMsg(null)}
        onForwardTo={(ft) => void handleForwardTo(ft)}
      />

      {/* Unified Messenger-Style Contact / Group Info & Management Hub */}
      <ChatInfoModal
        open={profileOpen}
        chat={chat}
        statusText={statusText}
        groupMeta={groupMeta}
        activeMessagesCount={msgs.filter((m) => m.kind !== "system" && !m.deleted).length}
        activePinnedCount={activePinnedMessages.length}
        mediaGalleryItems={mediaGalleryItems}
        linkTotalCount={linkTotalCount}
        docTotalCount={docTotalCount}
        starredCount={starredCount}
        isPinned={Boolean(isPinned)}
        isGroupAdmin={isGroupAdmin}
        activePolicy={activePolicy}
        activeInviteCode={activeInviteCode}
        pendingRequests={pendingRequests}
        inviteableFriends={inviteableFriends}
        resolvedMembers={resolvedMembers}
        invitePickerOpen={invitePickerOpen}
        onToggleInvitePicker={() => setInvitePickerOpen((v) => !v)}
        onClose={() => {
          setProfileOpen(false);
          setInvitePickerOpen(false);
        }}
        onOpenVault={(tab) => {
          setProfileOpen(false);
          setVaultTab(tab);
        }}
        onTogglePin={() => {
          onTogglePin?.();
          showNotice(isPinned ? "تم إلغاء التثبيت" : "تم التثبيت");
        }}
        onToggleMute={onToggleMute}
        onOpenSearch={() => {
          setProfileOpen(false);
          setSearchOpen(true);
          setTimeout(() => searchInputRef.current?.focus(), 60);
        }}
        onRequestClear={() => {
          setProfileOpen(false);
          setConfirmClear(true);
        }}
        onRequestBlock={() => {
          setProfileOpen(false);
          onBlock();
        }}
        onCopyGroupInvite={(mode) => void copyGroupInvite(mode)}
        onRegenerateGroupCode={regenerateGroupCode}
        onToggleGroupPolicy={toggleGroupPolicy}
        onApproveRequest={handleApproveRequest}
        onDeclineRequest={handleDeclineRequest}
        onInviteFriend={handleInviteFriend}
        getSenderPalette={getSenderPalette}
        formatRelativeRequestTime={formatRelativeRequestTime}
      />

      {/* Media / Links / Docs / Starred / Pinned Vault Drawer */}
      {vaultTab && (
        <MediaGalleryDrawer
          msgs={msgs}
          initialTab={vaultTab}
          pinnedIds={pinnedIds}
          onJumpToMsg={(msgId) => scrollToMessage(msgId)}
          onClose={() => setVaultTab(null)}
        />
      )}

      {/* Clear Confirmation Modal */}
      <ChatConfirmClearModal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={clearChat}
      />

      {toastMsg && (
        <div className="ogc-toast" role="status">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

function isJumboEmojiOnly(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length > 24) return false;
  const compact = trimmed.replace(/\s+/g, "");
  if (
    !/^(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)+$/u.test(compact)
  ) {
    return false;
  }
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return [...seg.segment(compact)].length <= 3;
  }
  return [...compact].filter((ch) => ch !== "\uFE0F" && ch !== "\u200D").length <= 3;
}

function MessageRow({
  msg,
  isNew = false,
  isGroup,
  posClass,
  senderPalette,
  searchQuery,
  highlighted,
  translating,
  fmt,
  refCallback,
  onOpenActions,
  onOpenProfile,
  onOpenImage,
  onReply,
  onJumpReply,
  onView,
  onToggleReaction,
}: {
  msg: ChatMsg;
  isNew?: boolean;
  isGroup: boolean;
  posClass: string;
  senderPalette: { bg: string; text: string };
  searchQuery: string;
  highlighted: boolean;
  translating: boolean;
  fmt: (ts: number) => string;
  refCallback: (el: HTMLDivElement | null) => void;
  onOpenActions: () => void;
  onOpenProfile: () => void;
  onOpenImage: (src: string, caption?: string) => void;
  onReply: () => void;
  onJumpReply: (id: string) => void;
  onView: () => void;
  onToggleReaction: (emoji: string) => void;
}) {
  const [dragX, setDragX] = useState(0);
  const [pressing, setPressing] = useState(false);
  const dragXRef = useRef(0);
  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);
  const swipeAxis = useRef<"x" | "y" | null>(null);
  const didTriggerSwipeSound = useRef(false);
  const pressTimer = useRef<number | null>(null);
  const suppressContextUntilRef = useRef(0);
  const [revealed, setRevealed] = useState(!msg.viewOnce || !!msg.viewed);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const reactionEntries = Object.entries(getNormalizedReactions(msg)).filter(
    ([, v]) => v.count > 0,
  );
  const showSenderName =
    isGroup &&
    msg.from === "them" &&
    msg.senderName &&
    (posClass === "group-first" || posClass === "group-single");
  const firstUrl = !msg.deleted && !msg.viewOnce ? extractUrls(msg.text)[0] : undefined;
  const hasVisibleBody = !msg.deleted && !(msg.viewOnce && (!revealed || msg.viewed));
  const hasTranslationBlock = !msg.deleted && (!!msg.translation || translating);
  const isImageOnly =
    hasVisibleBody &&
    !!msg.image?.dataUrl &&
    !msg.text?.trim() &&
    !msg.file &&
    !msg.location &&
    !msg.audio &&
    !firstUrl &&
    !hasTranslationBlock &&
    !msg.replyTo &&
    !msg.forwardedFrom;
  const isJumboEmoji =
    hasVisibleBody &&
    !msg.image?.dataUrl &&
    !msg.file &&
    !msg.location &&
    !msg.audio &&
    !firstUrl &&
    !hasTranslationBlock &&
    !msg.replyTo &&
    !msg.forwardedFrom &&
    !showSenderName &&
    isJumboEmojiOnly(msg.text);
  const isTextEndingBubble =
    hasVisibleBody && !!msg.text?.trim() && !firstUrl && !hasTranslationBlock && !isJumboEmoji;

  const sortedReactions =
    reactionEntries.length > 4
      ? [...reactionEntries].sort(
          (a, b) => Number(b[1].mine) - Number(a[1].mine) || b[1].count - a[1].count,
        )
      : reactionEntries;
  const visibleReactions =
    sortedReactions.length > 4 ? sortedReactions.slice(0, 3) : sortedReactions;
  const hiddenReactionCount = sortedReactions.length > 4 ? sortedReactions.length - 3 : 0;

  const clearLongPress = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const onDown = (x: number, y: number) => {
    setPressing(true);
    dragXRef.current = 0;
    startX.current = x;
    startY.current = y;
    swipeAxis.current = null;
    didTriggerSwipeSound.current = false;
    pressTimer.current = window.setTimeout(() => {
      suppressContextUntilRef.current = Date.now() + 850;
      setPressing(false);
      onOpenActions();
      startX.current = null;
      startY.current = null;
    }, 440);
  };

  const onMove = (x: number, y: number) => {
    if (startX.current == null || startY.current == null) return;
    const dx = x - startX.current;
    const dy = y - startY.current;

    if (swipeAxis.current === null && (Math.abs(dx) > 7 || Math.abs(dy) > 7)) {
      swipeAxis.current = Math.abs(dy) > Math.abs(dx) * 1.15 ? "y" : "x";
      clearLongPress();
      setPressing(false);
    }

    if (swipeAxis.current !== "x" || msg.deleted) return;

    const clamped =
      msg.from === "me" ? Math.min(0, Math.max(-78, dx)) : Math.max(0, Math.min(78, dx));
    if (Math.abs(clamped) >= 44 && !didTriggerSwipeSound.current) {
      didTriggerSwipeSound.current = true;
      playUiSound("swipe");
    }
    dragXRef.current = clamped;
    setDragX(clamped);
  };

  const onUp = () => {
    setPressing(false);
    clearLongPress();
    if (Math.abs(dragXRef.current) >= 44 && !msg.deleted) onReply();
    dragXRef.current = 0;
    setDragX(0);
    startX.current = null;
    startY.current = null;
    swipeAxis.current = null;
    didTriggerSwipeSound.current = false;
  };

  const handleReveal = () => {
    if (msg.viewOnce && !msg.viewed) {
      setRevealed(true);
      window.setTimeout(() => onView(), 4000);
    }
  };

  const togglePlay = () => {
    if (!msg.audio) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(msg.audio.url);
      audioRef.current.onended = () => setPlaying(false);
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      void audioRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <div
      ref={refCallback}
      className={`ogc-msg-wrap ${msg.from === "me" ? "me" : "them"} ${posClass} ${
        reactionEntries.length > 0 ? "has-reacts" : ""
      } ${isNew ? "ogc-msg-enter" : ""}`}
    >
      <div className="ogc-msg-col">
        {!msg.deleted && Math.abs(dragX) > 8 && (
          <span
            className={`ogc-swipe-reply-hint ${Math.abs(dragX) >= 44 ? "ready" : ""}`}
            aria-hidden="true"
          >
            <Reply size={16} />
          </span>
        )}
        <div
          className="ogc-swipe-slider"
          style={{
            transform: dragX ? `translate3d(${dragX}px, 0, 0)` : undefined,
            transition: dragX ? "none" : "transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <div
            className={`ogc-msg ${highlighted ? "highlighted" : ""} ${msg.deleted ? "deleted" : ""} ${
              pressing ? "pressing" : ""
            } ${isImageOnly ? "is-image-only" : ""} ${isJumboEmoji ? "is-jumbo-emoji" : ""}`}
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) onDown(t.clientX, t.clientY);
            }}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (t) onMove(t.clientX, t.clientY);
            }}
            onTouchEnd={onUp}
            onTouchCancel={onUp}
            onMouseDown={(e) => {
              if (e.button === 0) onDown(e.clientX, e.clientY);
            }}
            onMouseMove={(e) => e.buttons === 1 && onMove(e.clientX, e.clientY)}
            onMouseUp={onUp}
            onMouseLeave={() => {
              if (startX.current != null) onUp();
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              if (Date.now() < suppressContextUntilRef.current) return;
              onOpenActions();
            }}
          >
            {!msg.deleted && (
              <button
                type="button"
                className="ogc-msg-quick-btn"
                onTouchStart={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenActions();
                }}
                aria-label="خيارات الرسالة"
              >
                <ChevronDown size={14} />
              </button>
            )}

            {showSenderName && (
              <button
                type="button"
                className="ogc-sender-name-btn"
                style={{ color: senderPalette.text }}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenProfile();
                }}
              >
                {msg.senderName}
              </button>
            )}

            {msg.forwardedFrom && !msg.deleted && (
              <div className="ogc-forwarded-tag">
                <Forward size={11} />
                <span>رسالة محوّلة</span>
              </div>
            )}

            {msg.replyTo && !msg.deleted && (
              <button
                type="button"
                className="ogc-msg-reply"
                onClick={(e) => {
                  e.stopPropagation();
                  onJumpReply(msg.replyTo!.id);
                }}
              >
                <CornerUpLeft size={11} />
                <span>{msg.replyTo.text}</span>
              </button>
            )}

            {(() => {
              const metaMode = isImageOnly
                ? "is-overlay"
                : isJumboEmoji
                  ? "is-pill"
                  : isTextEndingBubble
                    ? "is-inline"
                    : "is-footer";

              const metaNode = (
                <div
                  className={`ogc-msg-meta ${metaMode}`}
                  title={new Date(msg.ts).toLocaleString("ar-EG")}
                >
                  {msg.starred && !msg.deleted && (
                    <Star size={10} className="ogc-meta-star" fill="currentColor" />
                  )}
                  {msg.pinned && !msg.deleted && <Pin size={10} className="ogc-meta-pin" />}
                  {msg.edited && !msg.deleted && <span className="ogc-edited-tag">معدّلة</span>}
                  <span className="ogc-meta-time">{fmt(msg.ts)}</span>
                  {msg.viewOnce && <Eye size={10} />}
                  {msg.from === "me" && !msg.deleted && (
                    <span
                      className={`ogc-receipt ${msg.status === "read" ? "read" : ""}`}
                      aria-label="حالة الإرسال"
                    >
                      {msg.status === "sent" ? <Check size={13} /> : <CheckCheck size={13} />}
                    </span>
                  )}
                </div>
              );

              return (
                <>
                  {msg.deleted ? (
                    <div className="ogc-deleted-text">تم حذف هذه الرسالة</div>
                  ) : msg.viewOnce && !revealed ? (
                    <button type="button" className="ogc-view-once-hidden" onClick={handleReveal}>
                      <Eye size={14} />
                      <span>{msg.image ? "صورة تُعرض مرة واحدة" : "اضغط للعرض مرة واحدة"}</span>
                    </button>
                  ) : msg.viewOnce && msg.viewed ? (
                    <div className="ogc-view-once-gone">
                      <EyeOff size={14} />
                      <span>انتهى عرض هذه الرسالة</span>
                    </div>
                  ) : (
                    <>
                      {msg.image?.dataUrl && (
                        <div className="ogc-msg-media-stage">
                          <button
                            type="button"
                            className="ogc-msg-image-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenImage(msg.image!.dataUrl, msg.text || msg.image!.name);
                            }}
                          >
                            <img
                              src={msg.image.dataUrl}
                              alt={msg.text || msg.image.name || "صورة"}
                            />
                          </button>
                          {isImageOnly && metaNode}
                        </div>
                      )}

                      {msg.file && (
                        <div
                          className="ogc-file-card"
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          <span className="ogc-file-ico">
                            <FileText size={18} />
                          </span>
                          <div className="ogc-file-meta">
                            <strong>{msg.file.name}</strong>
                            <small>{formatFileSize(msg.file.size)}</small>
                          </div>
                          {msg.file.dataUrl && (
                            <a
                              href={msg.file.dataUrl}
                              download={msg.file.name}
                              className="ogc-file-dl"
                              aria-label="تحميل الملف"
                            >
                              <Download size={16} />
                            </a>
                          )}
                        </div>
                      )}

                      {msg.location && (
                        <a
                          href={`https://www.google.com/maps?q=${msg.location.lat.toFixed(6)},${msg.location.lng.toFixed(6)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ogc-location-card"
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          <span className="ogc-loc-badge">
                            <MapPin size={18} />
                          </span>
                          <div className="ogc-loc-info">
                            <strong>{msg.location.label}</strong>
                            <small>
                              {msg.location.lat.toFixed(4)}, {msg.location.lng.toFixed(4)}
                            </small>
                          </div>
                          <ExternalLink size={14} className="ogc-loc-ext" />
                        </a>
                      )}

                      {msg.audio && (
                        <div className="ogc-audio">
                          <button
                            type="button"
                            className="ogc-audio-btn"
                            onClick={togglePlay}
                            aria-label={playing ? "إيقاف" : "تشغيل"}
                          >
                            {playing ? <Pause size={16} /> : <Play size={16} />}
                          </button>
                          <div className="ogc-audio-wave">
                            {msg.audio.waveform.map((l, i) => (
                              <span key={i} style={{ height: `${Math.max(4, l * 24)}px` }} />
                            ))}
                          </div>
                          <div className="ogc-audio-dur">
                            {formatDurationClock(msg.audio.duration)}
                          </div>
                        </div>
                      )}

                      {msg.text &&
                        (isTextEndingBubble ? (
                          <div className="ogc-msg-flow">
                            <div className="ogc-msg-text" dir="auto">
                              {highlightMatch(msg.text, searchQuery)}
                            </div>
                            {metaNode}
                          </div>
                        ) : (
                          <div className="ogc-msg-text" dir="auto">
                            {highlightMatch(msg.text, searchQuery)}
                          </div>
                        ))}

                      {firstUrl && <LinkPreviewCard url={firstUrl} />}
                    </>
                  )}

                  {msg.translation && !msg.deleted && (
                    <div className="ogc-msg-translation">
                      <Languages size={11} />
                      <span>{msg.translation}</span>
                    </div>
                  )}

                  {translating && !msg.translation && !msg.deleted && (
                    <div className="ogc-msg-translation loading">
                      <Languages size={11} />
                      <span>جاري الترجمة...</span>
                    </div>
                  )}

                  {!isImageOnly && !isTextEndingBubble && metaNode}
                </>
              );
            })()}
          </div>
        </div>

        {/* Non-overlapping Smart Reaction Row tucked cleanly beneath bubble */}
        {visibleReactions.length > 0 && !msg.deleted && (
          <div className="ogc-msg-reactions">
            {visibleReactions.map(([emoji, info]) => (
              <button
                key={emoji}
                type="button"
                className={`ogc-react-pill ${info.mine ? "mine" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleReaction(emoji);
                }}
              >
                <span>{emoji}</span>
                {info.count > 1 && <span className="ogc-react-count">{info.count}</span>}
              </button>
            ))}
            {hiddenReactionCount > 0 && (
              <button
                type="button"
                className="ogc-react-pill ogc-react-more"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenActions();
                }}
                aria-label={`عرض ${hiddenReactionCount} تفاعلات إضافية`}
              >
                +{hiddenReactionCount}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
