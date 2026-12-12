import type { ChatMeta } from "./ChatConversation";

export type ChatFlagsEntry = {
  pinned?: boolean;
  muted?: boolean;
  archived?: boolean;
  blocked?: boolean;
  deleted?: boolean;
  manualUnread?: boolean;
  readCleared?: boolean;
};

export type ChatFlagsMap = Record<string, ChatFlagsEntry>;

export type ChatThreadItem = ChatMeta & {
  type: "private" | "group" | "bot";
  preview: string;
  time: string;
  badge?: string;
  conversationId?: string;
  isLive?: boolean;
};

export const INITIAL_CHATS: ChatThreadItem[] = [
  {
    id: "c1",
    type: "group",
    avatar: "ن",
    name: "مجموعة ناروتو",
    preview: "صدرت الحلقة 289 للمناقشة",
    time: "1:15",
    badge: "5",
    isGroup: true,
    color: "linear-gradient(135deg, #F59E0B, #D97706)",
    description: "نادي نقاش حلقات ونظريات ناروتو وشيبودن وبوروتو أسبوعياً.",
    joinPolicy: "direct",
    inviteCode: "OTK-NRTO-2026",
    isAdmin: true,
  },
  {
    id: "c2",
    type: "private",
    avatar: "أ",
    name: "أحمد",
    preview: "هل شاهدت الحلقة الجديدة من One Piece؟",
    time: "2:30",
    badge: "2",
    online: true,
    color: "linear-gradient(135deg, #FF6B6B, #FF8E8E)",
  },
  {
    id: "c3",
    type: "bot",
    avatar: "ت",
    name: "تنبيهات الفصول",
    preview: "تحديث أسبوعي لمواعيد الحلقات والفصول",
    time: "12:00",
  },
  {
    id: "c4",
    type: "private",
    avatar: "س",
    name: "سارة",
    preview: "شاركت لوحة جديدة في غرفة الرسم",
    time: "أمس",
    color: "linear-gradient(135deg, #9B59B6, #8E44AD)",
  },
  {
    id: "c5",
    type: "group",
    avatar: "ع",
    name: "نقاش Attack on Titan",
    preview: "مراجعة مفتوحة لتطورات القصة والنهاية",
    time: "أمس",
    badge: "12",
    isGroup: true,
    color: "linear-gradient(135deg, #667eea, #764ba2)",
    description: "مجموعة خاصة بمراجعة الفصول وتحليل المشاهد — الانضمام يتطلب موافقة المشرف.",
    joinPolicy: "approval",
    inviteCode: "OTK-AOT-2026",
    isAdmin: true,
  },
  {
    id: "c6",
    type: "private",
    avatar: "م",
    name: "محمد",
    preview: "هل نبدأ تحدي المعرفة الآن؟",
    time: "منذ يومين",
    online: true,
    color: "linear-gradient(135deg, #3498DB, #2980B9)",
  },
];
