import type { Locale } from "./i18n/types";

export type GroupJoinPolicy = "direct" | "approval";

export type GroupMember = {
  name: string;
  avatar: string;
  role?: string;
  color?: string;
};

export type GroupJoinRequest = {
  id: string;
  name: string;
  avatar: string;
  requestedAt: number;
  note?: string;
};

export type GroupMeta = {
  description?: string;
  joinPolicy: GroupJoinPolicy;
  inviteCode: string;
  color?: string;
  emblem?: string;
  members?: GroupMember[];
  pendingRequests?: GroupJoinRequest[];
  initialized?: boolean;
};

const GROUP_META_PREFIX = "ogd:group:meta:";

export const GROUP_THEME_PRESETS = [
  {
    id: "violet",
    label: "بنفسجي",
    labelEn: "Violet",
    gradient: "linear-gradient(135deg, #667eea, #764ba2)",
  },
  {
    id: "coral",
    label: "مرجاني",
    labelEn: "Coral",
    gradient: "linear-gradient(135deg, #FF6B6B, #EE5253)",
  },
  {
    id: "teal",
    label: "فيروزي",
    labelEn: "Teal",
    gradient: "linear-gradient(135deg, #4ECDC4, #2d8a84)",
  },
  {
    id: "gold",
    label: "ذهبي",
    labelEn: "Gold",
    gradient: "linear-gradient(135deg, #F59E0B, #D97706)",
  },
  {
    id: "sky",
    label: "سماوي",
    labelEn: "Sky",
    gradient: "linear-gradient(135deg, #3B82F6, #1D4ED8)",
  },
] as const;

export const GROUP_EMBLEM_PRESETS = ["ن", "أ", "あ", "力", "星", "⛩", "剣", "音"] as const;

export const DEFAULT_INVITE_FRIENDS: GroupMember[] = [
  { name: "أحمد", avatar: "أ", color: "linear-gradient(135deg, #FF6B6B, #FF8E8E)" },
  { name: "سارة", avatar: "س", color: "linear-gradient(135deg, #9B59B6, #8E44AD)" },
  { name: "محمد", avatar: "م", color: "linear-gradient(135deg, #3498DB, #2980B9)" },
  { name: "يوكي", avatar: "ي", color: "linear-gradient(135deg, #4ECDC4, #2d8a84)" },
  { name: "كاي", avatar: "ك", color: "linear-gradient(135deg, #F59E0B, #D97706)" },
  { name: "ليلى", avatar: "ل", color: "linear-gradient(135deg, #EC4899, #DB2777)" },
  { name: "رين", avatar: "ر", color: "linear-gradient(135deg, #6366F1, #4F46E5)" },
  { name: "تارو", avatar: "ت", color: "linear-gradient(135deg, #10B981, #059669)" },
];

const EN_NAME_MAP: Record<string, { name: string; avatar: string }> = {
  أنت: { name: "You", avatar: "Y" },
  أحمد: { name: "Ahmed", avatar: "A" },
  سارة: { name: "Sara", avatar: "S" },
  محمد: { name: "Mohammed", avatar: "M" },
  يوكي: { name: "Yuki", avatar: "Y" },
  كاي: { name: "Kai", avatar: "K" },
  ليلى: { name: "Layla", avatar: "L" },
  رين: { name: "Ren", avatar: "R" },
  تارو: { name: "Taro", avatar: "T" },
  "تنبيهات الفصول": { name: "Chapter Alerts", avatar: "C" },
};

const EN_ROLE_MAP: Record<string, string> = {
  مشرف: "Admin",
  "مشرف مساعد": "Co-Admin",
  أنت: "You",
  متصل: "Online",
};

const EN_REQ_NOTE_MAP: Record<string, string> = {
  "أتابع المانجا والتحليلات وأرغب بالمشاركة معكم":
    "I follow the manga and breakdowns and would love to join!",
  "من فريق ترجمة المصطلحات اليابانية": "From the Japanese terminology team",
  "طلب انضمام عبر رمز الدعوة": "Join request via invite code",
};

export function localizeMemberDisplay(
  name?: string,
  avatar?: string,
  locale: Locale = "ar",
): { name: string; avatar: string } {
  const safeName = name || (locale === "en" ? "Member" : "عضو");
  const safeAvatar = avatar || safeName[0] || (locale === "en" ? "M" : "ع");
  if (locale !== "en") return { name: safeName, avatar: safeAvatar };
  const mapped = EN_NAME_MAP[safeName];
  if (mapped) return mapped;
  return { name: safeName, avatar: safeAvatar };
}

export function localizeGroupMember(member: GroupMember, locale: Locale = "ar"): GroupMember {
  if (locale !== "en") return member;
  const disp = localizeMemberDisplay(member.name, member.avatar, locale);
  return {
    ...member,
    name: disp.name,
    avatar: disp.avatar,
    role: member.role ? (EN_ROLE_MAP[member.role] ?? member.role) : undefined,
  };
}

export function localizeGroupRequest(
  req: GroupJoinRequest,
  locale: Locale = "ar",
): GroupJoinRequest {
  if (locale !== "en") return req;
  const disp = localizeMemberDisplay(req.name, req.avatar, locale);
  return {
    ...req,
    name: disp.name,
    avatar: disp.avatar,
    note: req.note ? (EN_REQ_NOTE_MAP[req.note] ?? req.note) : undefined,
  };
}

export function generateInviteCode(seed?: string): string {
  const clean = (seed || "")
    .replace(/[^A-Z0-9]/gi, "")
    .toUpperCase()
    .slice(0, 4);
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `OTK-${clean || "GRP"}-${rand}`;
}

export function loadGroupMeta(groupId: string): GroupMeta | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${GROUP_META_PREFIX}${groupId}`);
    if (!raw) return null;
    return JSON.parse(raw) as GroupMeta;
  } catch {
    return null;
  }
}

export function saveGroupMeta(groupId: string, meta: GroupMeta): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${GROUP_META_PREFIX}${groupId}`, JSON.stringify(meta));
  } catch {
    /* ignore storage limits */
  }
}

export function getOrInitGroupMeta(
  groupId: string,
  defaults?: {
    description?: string;
    joinPolicy?: GroupJoinPolicy;
    inviteCode?: string;
    color?: string;
    emblem?: string;
    members?: GroupMember[];
  },
): GroupMeta {
  const existing = loadGroupMeta(groupId);
  if (existing && existing.initialized) {
    return {
      description: existing.description ?? defaults?.description,
      joinPolicy: existing.joinPolicy ?? defaults?.joinPolicy ?? "direct",
      inviteCode: existing.inviteCode || defaults?.inviteCode || generateInviteCode(groupId),
      color: existing.color ?? defaults?.color,
      emblem: existing.emblem ?? defaults?.emblem,
      members: existing.members ?? defaults?.members,
      pendingRequests: existing.pendingRequests ?? [],
      initialized: true,
    };
  }

  const seededRequests: GroupJoinRequest[] =
    groupId === "c5" && !(existing?.pendingRequests && existing.pendingRequests.length > 0)
      ? [
          {
            id: "req-seed-1",
            name: "رين",
            avatar: "ر",
            requestedAt: Date.now() - 42 * 60_000,
            note: "أتابع المانجا والتحليلات وأرغب بالمشاركة معكم",
          },
          {
            id: "req-seed-2",
            name: "تارو",
            avatar: "ت",
            requestedAt: Date.now() - 18 * 60_000,
            note: "من فريق ترجمة المصطلحات اليابانية",
          },
        ]
      : (existing?.pendingRequests ?? []);

  const merged: GroupMeta = {
    description: existing?.description ?? defaults?.description,
    joinPolicy: existing?.joinPolicy ?? defaults?.joinPolicy ?? "direct",
    inviteCode: existing?.inviteCode || defaults?.inviteCode || generateInviteCode(groupId),
    color: existing?.color ?? defaults?.color,
    emblem: existing?.emblem ?? defaults?.emblem,
    members: existing?.members ?? defaults?.members,
    pendingRequests: seededRequests,
    initialized: true,
  };
  saveGroupMeta(groupId, merged);
  return merged;
}

export function buildGroupInviteUrl(inviteCode: string): string {
  if (typeof window === "undefined") return `https://otaka.app/join/${inviteCode}`;
  return `${window.location.origin}/dashboard?join=${encodeURIComponent(inviteCode)}`;
}

const GROUP_TAG_RE = /\[\[OTK:(direct|approval):([A-Z0-9-]+)\]\]$/;

/**
 * Encodes join policy & invite code unobtrusively at the tail of chat_conversations.description
 * so Supabase persists group policy without requiring schema migrations.
 */
export function encodeGroupDescription(
  description: string,
  joinPolicy: GroupJoinPolicy,
  inviteCode: string,
): string {
  const clean = description.trim();
  const tag = `[[OTK:${joinPolicy}:${inviteCode}]]`;
  return clean ? `${clean}\n${tag}` : tag;
}

export function decodeGroupDescription(
  raw: string | null | undefined,
  fallbackId: string,
): {
  description: string;
  joinPolicy: GroupJoinPolicy;
  inviteCode: string;
} {
  const source = (raw || "").trim();
  const match = source.match(GROUP_TAG_RE);
  if (!match) {
    return {
      description: source,
      joinPolicy: "direct",
      inviteCode: generateInviteCode(fallbackId),
    };
  }
  return {
    description: source.replace(GROUP_TAG_RE, "").trim(),
    joinPolicy: match[1] as GroupJoinPolicy,
    inviteCode: match[2],
  };
}
