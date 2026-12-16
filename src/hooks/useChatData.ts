import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import { formatChatMessagePreview, pickLatestMessagesByConversation } from "@/lib/chat-utils";
import type { Locale } from "@/lib/i18n/types";
import {
  decodeGroupDescription,
  encodeGroupDescription,
  generateInviteCode,
  loadGroupMeta,
  saveGroupMeta,
  type GroupJoinPolicy,
} from "@/lib/group-settings";

export type LiveChat = {
  id: string;
  name: string;
  avatar: string;
  color?: string;
  online?: boolean;
  type: "private" | "group" | "bot";
  preview: string;
  time: string;
  lastMessageAt?: string;
  badge?: string;
  isGroup?: boolean;
  isPinned?: boolean;
  isMuted?: boolean;
  isArchived?: boolean;
  description?: string;
  joinPolicy?: GroupJoinPolicy;
  inviteCode?: string;
  isAdmin?: boolean;
  memberIds?: string[];
};

export type LiveMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string | null;
  message_type: "text" | "image" | "video" | "audio" | "sticker" | "file";
  created_at: string;
  is_deleted: boolean;
  is_edited?: boolean;
  is_view_once?: boolean;
  media_url?: string | null;
  reply_to_id?: string | null;
};

const AVATAR_EMOJI = ["あ", "ع", "ن", "س", "ك", "م", "ي", "ر"];
function hashAvatar(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_EMOJI[h % AVATAR_EMOJI.length];
}

function formatTime(iso: string, locale: Locale = "ar") {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay)
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return locale === "en" ? "Yesterday" : "أمس";
  return d.toLocaleDateString(locale === "en" ? "en-US" : "ar");
}

export function useLiveChats(userId: string | null, locale: Locale = "ar") {
  const [chats, setChats] = useState<LiveChat[]>([]);
  const [loading, setLoading] = useState(true);
  const convIdsRef = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    if (!userId || !isSupabaseConfigured()) {
      convIdsRef.current = new Set();
      setChats([]);
      setLoading(false);
      return;
    }
    setLoading(true);

    const { data: parts } = await supabase
      .from("chat_participants")
      .select("conversation_id, is_pinned, is_muted, is_archived, is_admin")
      .eq("user_id", userId);
    const partMap = new Map((parts ?? []).map((p) => [p.conversation_id, p]));
    const convIds = (parts ?? []).map((p) => p.conversation_id);
    convIdsRef.current = new Set(convIds);

    if (convIds.length === 0) {
      setChats([]);
      setLoading(false);
      return;
    }

    // Batch-fetch conversations, participants, and recent messages in parallel instead of N+1 loops
    const batchLimit = Math.min(Math.max(convIds.length * 6, 40), 300);
    const [{ data: convs }, { data: allParts }, { data: recentMsgs }] = await Promise.all([
      supabase
        .from("chat_conversations")
        .select("id, type, name, avatar_url, description, created_by, last_message_at")
        .in("id", convIds)
        .order("last_message_at", { ascending: false }),
      supabase
        .from("chat_participants")
        .select("conversation_id, user_id")
        .in("conversation_id", convIds),
      supabase
        .from("chat_messages")
        .select("conversation_id, content, message_type, is_deleted, created_at")
        .in("conversation_id", convIds)
        .order("created_at", { ascending: false })
        .limit(batchLimit),
    ]);

    const otherIds = new Set<string>();
    (allParts ?? []).forEach((p) => {
      if (p.user_id !== userId) otherIds.add(p.user_id);
    });
    const { data: profs } = otherIds.size
      ? await supabase
          .from("profiles")
          .select("id, display_name, avatar_url, is_online")
          .in("id", [...otherIds])
      : {
          data: [] as {
            id: string;
            display_name: string;
            avatar_url: string | null;
            is_online: boolean;
          }[],
        };
    const profMap = new Map(profs?.map((p) => [p.id, p]) ?? []);

    const latestByConv = pickLatestMessagesByConversation(recentMsgs ?? []);
    const missingConvIds = convIds.filter((cid) => !latestByConv.has(cid));
    if (missingConvIds.length > 0 && recentMsgs && recentMsgs.length >= batchLimit) {
      const fallbackResults = await Promise.all(
        missingConvIds.map((cid) =>
          supabase
            .from("chat_messages")
            .select("conversation_id, content, message_type, is_deleted, created_at")
            .eq("conversation_id", cid)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
        ),
      );
      for (const res of fallbackResults) {
        if (res.data) latestByConv.set(res.data.conversation_id, res.data);
      }
    }

    const list: LiveChat[] = (convs ?? []).map((c) => {
      const membersHere = (allParts ?? []).filter((p) => p.conversation_id === c.id);
      const other = membersHere.find((m) => m.user_id !== userId);
      const otherProf = other ? profMap.get(other.user_id) : null;
      const myFlags = partMap.get(c.id);
      const isGroup = c.type === "group";
      const decoded = isGroup ? decodeGroupDescription(c.description, c.id) : null;
      const localMeta = isGroup ? loadGroupMeta(c.id) : null;
      const name = isGroup
        ? c.name || (locale === "en" ? "Group" : "مجموعة")
        : otherProf?.display_name || (locale === "en" ? "Member" : "مستخدم");
      const avatar = isGroup
        ? localMeta?.emblem || c.avatar_url || (locale === "en" ? "G" : "م")
        : otherProf?.avatar_url || hashAvatar(other?.user_id || c.id);
      return {
        id: c.id,
        name,
        avatar,
        color: isGroup ? localMeta?.color : undefined,
        type: isGroup ? "group" : "private",
        online: !isGroup && !!otherProf?.is_online,
        preview: formatChatMessagePreview(latestByConv.get(c.id), locale),
        time: formatTime(c.last_message_at, locale),
        lastMessageAt: c.last_message_at,
        isGroup,
        isPinned: !!myFlags?.is_pinned,
        isMuted: !!myFlags?.is_muted,
        isArchived: !!myFlags?.is_archived,
        description: localMeta?.description ?? decoded?.description,
        joinPolicy: localMeta?.joinPolicy ?? decoded?.joinPolicy,
        inviteCode: localMeta?.inviteCode ?? decoded?.inviteCode,
        isAdmin: isGroup && (!!myFlags?.is_admin || c.created_by === userId),
        memberIds: membersHere.map((m) => m.user_id),
      };
    });
    setChats(list);
    setLoading(false);
  }, [locale, userId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!userId || !isSupabaseConfigured()) return;
    let timer: number | null = null;
    const scheduleReload = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => void load(), 120);
    };

    const channel = supabase
      .channel(`chats-list:${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_messages" },
        (payload) => {
          const cid =
            (payload.new as { conversation_id?: string } | null)?.conversation_id ||
            (payload.old as { conversation_id?: string } | null)?.conversation_id;
          if (!cid || convIdsRef.current.has(cid)) {
            scheduleReload();
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "chat_participants",
          filter: `user_id=eq.${userId}`,
        },
        () => scheduleReload(),
      )
      .subscribe();
    return () => {
      if (timer) window.clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [userId, load]);

  return { chats, loading, reload: load };
}

export type TypingBroadcastPayload = {
  userId?: string;
  name?: string;
  typing?: boolean;
};

type TypingEntry = { name: string; userId: string };
type TypingListener = (map: Record<string, TypingEntry>) => void;

type ManagedTypingRoom = {
  channel: ReturnType<typeof supabase.channel>;
  refCount: number;
  active: Record<string, TypingEntry>;
  timers: Map<string, number>;
  listeners: Set<TypingListener>;
};

const typingRooms = new Map<string, ManagedTypingRoom>();

function notifyTypingRoom(room: ManagedTypingRoom) {
  const snapshot = { ...room.active };
  room.listeners.forEach((fn) => fn(snapshot));
}

function retainTypingRoom(
  conversationId: string,
  myId: string,
  listener: TypingListener,
): () => void {
  let room = typingRooms.get(conversationId);
  if (!room) {
    const created: ManagedTypingRoom = {
      refCount: 0,
      active: {},
      timers: new Map(),
      listeners: new Set(),
      channel: supabase.channel(`typing:${conversationId}`),
    };
    created.channel
      .on("broadcast", { event: "typing" }, (msg) => {
        const payload = msg.payload as TypingBroadcastPayload | undefined;
        if (!payload?.userId || payload.userId === myId) return;
        const senderId = payload.userId;
        const prevTimer = created.timers.get(senderId);
        if (prevTimer) window.clearTimeout(prevTimer);

        if (payload.typing === false) {
          if (senderId in created.active) {
            delete created.active[senderId];
            notifyTypingRoom(created);
          }
          return;
        }

        created.active[senderId] = { userId: senderId, name: payload.name || "__anon__" };
        notifyTypingRoom(created);

        const t = window.setTimeout(() => {
          if (senderId in created.active) {
            delete created.active[senderId];
            notifyTypingRoom(created);
          }
          created.timers.delete(senderId);
        }, 3200);
        created.timers.set(senderId, t);
      })
      .subscribe();

    typingRooms.set(conversationId, created);
    room = created;
  }

  room.refCount += 1;
  room.listeners.add(listener);
  listener({ ...room.active });

  return () => {
    const cur = typingRooms.get(conversationId);
    if (!cur) return;
    cur.listeners.delete(listener);
    cur.refCount = Math.max(0, cur.refCount - 1);
    if (cur.refCount === 0) {
      cur.timers.forEach((t) => window.clearTimeout(t));
      supabase.removeChannel(cur.channel);
      typingRooms.delete(conversationId);
    }
  };
}

export async function sendTypingSignal(
  conversationId: string,
  userId: string,
  name: string,
  typing: boolean,
) {
  if (!isSupabaseConfigured()) return;
  const room = typingRooms.get(conversationId);
  const channel = room?.channel ?? supabase.channel(`typing:${conversationId}`);
  try {
    await channel.send({
      type: "broadcast",
      event: "typing",
      payload: { userId, name, typing } satisfies TypingBroadcastPayload,
    });
  } catch {
    /* ignore transient broadcast failures */
  }
}

/** Subscribe to live typing names for a single open conversation. */
export function useConversationTyping(
  conversationId: string | null,
  myId: string | null,
): string[] {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    if (!conversationId || !myId || !isSupabaseConfigured()) {
      setNames([]);
      return;
    }
    return retainTypingRoom(conversationId, myId, (activeMap) => {
      setNames(Object.values(activeMap).map((entry) => entry.name));
    });
  }, [conversationId, myId]);

  return names;
}

/** Subscribe to live typing presence across active conversations for thread list previews. */
export function useLiveTypingMap(conversationIds: string[], myId: string | null) {
  const [typingByConv, setTypingByConv] = useState<Record<string, string[]>>({});
  const key = conversationIds.slice(0, 20).join("|");

  useEffect(() => {
    if (!myId || !isSupabaseConfigured() || !key) {
      setTypingByConv({});
      return;
    }

    const ids = key.split("|").filter(Boolean);
    const cleanups = ids.map((cid) =>
      retainTypingRoom(cid, myId, (activeMap) => {
        const list = Object.values(activeMap).map((entry) => entry.name);
        setTypingByConv((cur) => {
          if (list.length === 0) {
            if (!(cid in cur)) return cur;
            const next = { ...cur };
            delete next[cid];
            return next;
          }
          return { ...cur, [cid]: list };
        });
      }),
    );

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [key, myId]);

  return typingByConv;
}

export async function updateParticipantFlags(
  conversationId: string,
  userId: string,
  patch: { is_pinned?: boolean; is_muted?: boolean; is_archived?: boolean; last_read_at?: string },
) {
  if (!isSupabaseConfigured()) return;
  const { error } = await supabase
    .from("chat_participants")
    .update(patch)
    .eq("conversation_id", conversationId)
    .eq("user_id", userId);
  if (error) throw error;
}

export type LiveReaction = {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
};

export type ParticipantProfile = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  is_online: boolean;
};

export function useLiveMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [reactions, setReactions] = useState<LiveReaction[]>([]);
  const [readByOthers, setReadByOthers] = useState<Set<string>>(new Set());
  const [profiles, setProfiles] = useState<Record<string, ParticipantProfile>>({});
  const [loading, setLoading] = useState(true);
  const msgIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!conversationId || !isSupabaseConfigured()) {
      msgIdsRef.current = new Set();
      setMessages([]);
      setReactions([]);
      setReadByOthers(new Set());
      setProfiles({});
      setLoading(false);
      return;
    }
    setLoading(true);
    let alive = true;
    let metaTimer: number | null = null;

    const loadReactionsAndReads = async (msgIds: string[]) => {
      if (msgIds.length === 0) return;
      const [{ data: reactData }, { data: readData }] = await Promise.all([
        supabase
          .from("chat_message_reactions")
          .select("id, message_id, user_id, emoji")
          .in("message_id", msgIds),
        supabase.from("chat_message_reads").select("message_id, user_id").in("message_id", msgIds),
      ]);
      if (alive) {
        setReactions((reactData ?? []) as LiveReaction[]);
        setReadByOthers(new Set((readData ?? []).map((r) => `${r.message_id}:${r.user_id}`)));
      }
    };

    const loadAll = async () => {
      const [{ data: msgData }, { data: partData }] = await Promise.all([
        supabase
          .from("chat_messages")
          .select("*")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true })
          .limit(200),
        supabase.from("chat_participants").select("user_id").eq("conversation_id", conversationId),
      ]);
      if (!alive) return;

      const msgs = (msgData ?? []) as LiveMessage[];
      const msgIds = msgs.map((m) => m.id);
      msgIdsRef.current = new Set(msgIds);
      setMessages(msgs);

      const userIds = [...new Set((partData ?? []).map((p) => p.user_id))];
      const [profResult] = await Promise.all([
        userIds.length > 0
          ? supabase
              .from("profiles")
              .select("id, display_name, avatar_url, bio, is_online")
              .in("id", userIds)
          : Promise.resolve({ data: null }),
        loadReactionsAndReads(msgIds),
      ]);

      if (alive && profResult.data) {
        const map: Record<string, ParticipantProfile> = {};
        for (const p of profResult.data) map[p.id] = p;
        setProfiles(map);
      }

      if (alive) setLoading(false);
    };

    const scheduleMetaRefresh = (payload: { new?: unknown; old?: unknown }) => {
      const msgId =
        (payload.new as { message_id?: string } | null)?.message_id ||
        (payload.old as { message_id?: string } | null)?.message_id;
      if (msgId && !msgIdsRef.current.has(msgId)) return;
      if (metaTimer) window.clearTimeout(metaTimer);
      metaTimer = window.setTimeout(() => {
        void loadReactionsAndReads([...msgIdsRef.current]);
      }, 80);
    };

    void loadAll();

    const channel = supabase
      .channel(`msgs:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const inserted = payload.new as LiveMessage;
          msgIdsRef.current.add(inserted.id);
          setMessages((prev) => {
            if (prev.some((m) => m.id === inserted.id)) return prev;
            return [...prev, inserted];
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "chat_messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const updated = payload.new as LiveMessage;
          setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_message_reactions" },
        (payload) => scheduleMetaRefresh(payload),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_message_reads" },
        (payload) => scheduleMetaRefresh(payload),
      )
      .subscribe();

    return () => {
      alive = false;
      if (metaTimer) window.clearTimeout(metaTimer);
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  return { messages, reactions, readByOthers, profiles, loading };
}

export async function sendTextMessage(
  conversationId: string,
  senderId: string,
  content: string,
  replyToId?: string,
  viewOnce?: boolean,
  options?: { messageType?: LiveMessage["message_type"]; mediaUrl?: string | null },
) {
  const { data, error } = await supabase
    .from("chat_messages")
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      content,
      message_type: options?.messageType ?? "text",
      media_url: options?.mediaUrl ?? null,
      reply_to_id: replyToId ?? null,
      is_view_once: !!viewOnce,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function editTextMessage(messageId: string, content: string) {
  const { error } = await supabase
    .from("chat_messages")
    .update({ content, is_edited: true, updated_at: new Date().toISOString() })
    .eq("id", messageId);
  if (error) throw error;
}

export async function softDeleteMessage(messageId: string) {
  const { error } = await supabase
    .from("chat_messages")
    .update({ is_deleted: true, updated_at: new Date().toISOString() })
    .eq("id", messageId);
  if (error) throw error;
}

export async function toggleMessageReaction(messageId: string, userId: string, emoji: string) {
  const { data: existingRows } = await supabase
    .from("chat_message_reactions")
    .select("id, emoji")
    .eq("message_id", messageId)
    .eq("user_id", userId);

  const rows = existingRows ?? [];
  const sameEmojiExists = rows.some((row) => row.emoji === emoji);

  if (rows.length > 0) {
    const { error: delError } = await supabase
      .from("chat_message_reactions")
      .delete()
      .eq("message_id", messageId)
      .eq("user_id", userId);
    if (delError) throw delError;
  }

  if (sameEmojiExists) return;

  const { error } = await supabase
    .from("chat_message_reactions")
    .insert({ message_id: messageId, user_id: userId, emoji });
  if (error) throw error;
}

export async function markConversationRead(
  conversationId: string,
  userId: string,
  messageIds: string[],
) {
  await supabase
    .from("chat_participants")
    .update({ last_read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .eq("user_id", userId);

  if (messageIds.length > 0) {
    await supabase.from("chat_message_reads").upsert(
      messageIds.map((message_id) => ({ message_id, user_id: userId })),
      { onConflict: "message_id,user_id", ignoreDuplicates: true },
    );
  }
}

export async function startPrivateChat(myId: string, otherId: string): Promise<string> {
  const { data: mine } = await supabase
    .from("chat_participants")
    .select("conversation_id")
    .eq("user_id", myId);
  const myConvIds = (mine ?? []).map((p) => p.conversation_id);
  if (myConvIds.length) {
    const { data: theirs } = await supabase
      .from("chat_participants")
      .select("conversation_id, chat_conversations!inner(type)")
      .in("conversation_id", myConvIds)
      .eq("user_id", otherId);
    const shared = (theirs ?? []).find(
      (t) =>
        (t as unknown as { chat_conversations: { type: string } }).chat_conversations.type ===
        "private",
    );
    if (shared) return shared.conversation_id;
  }
  const { data: conv, error } = await supabase
    .from("chat_conversations")
    .insert({ type: "private", created_by: myId })
    .select()
    .single();
  if (error) throw error;
  const { error: pErr } = await supabase.from("chat_participants").insert([
    { conversation_id: conv.id, user_id: myId },
    { conversation_id: conv.id, user_id: otherId },
  ]);
  if (pErr) throw pErr;
  return conv.id;
}

export type CreateGroupOptions = {
  name: string;
  description?: string;
  avatar?: string;
  color?: string;
  joinPolicy?: GroupJoinPolicy;
  inviteCode?: string;
  memberIds: string[];
};

export async function createGroupChat(
  myId: string,
  options: CreateGroupOptions,
  locale: Locale = "ar",
): Promise<{
  id: string;
  name: string;
  avatar: string;
  color?: string;
  description?: string;
  joinPolicy: GroupJoinPolicy;
  inviteCode: string;
}> {
  const cleanName = options.name.trim() || (locale === "en" ? "New Group" : "مجموعة جديدة");
  const joinPolicy: GroupJoinPolicy = options.joinPolicy ?? "direct";
  const inviteCode = options.inviteCode?.trim() || generateInviteCode(cleanName);
  const avatar =
    options.avatar?.trim() || cleanName[0]?.toUpperCase() || (locale === "en" ? "G" : "م");
  const encodedDesc = encodeGroupDescription(options.description || "", joinPolicy, inviteCode);

  const { data: conv, error } = await supabase
    .from("chat_conversations")
    .insert({
      type: "group",
      name: cleanName,
      avatar_url: avatar,
      description: encodedDesc,
      created_by: myId,
    })
    .select()
    .single();
  if (error) throw error;

  const uniqueIds = [...new Set(options.memberIds.filter((id) => id && id !== myId))];
  const rows = [
    { conversation_id: conv.id, user_id: myId, is_admin: true },
    ...uniqueIds.map((uid) => ({ conversation_id: conv.id, user_id: uid, is_admin: false })),
  ];
  const { error: pErr } = await supabase.from("chat_participants").insert(rows);
  if (pErr) throw pErr;

  saveGroupMeta(conv.id, {
    description: options.description?.trim() || "",
    joinPolicy,
    inviteCode,
    color: options.color,
    emblem: avatar,
    pendingRequests: [],
  });

  return {
    id: conv.id,
    name: cleanName,
    avatar,
    color: options.color,
    description: options.description?.trim() || "",
    joinPolicy,
    inviteCode,
  };
}

export async function listOtherProfiles(myId: string) {
  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, is_online")
    .neq("id", myId)
    .order("display_name")
    .limit(50);
  return data ?? [];
}
