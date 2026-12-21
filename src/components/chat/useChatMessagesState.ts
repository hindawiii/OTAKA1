import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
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
import { supabase } from "@/integrations/supabase/client";
import { translateText } from "@/lib/ai.functions";
import {
  estimateDataUrlBytes,
  extractDataUrlMime,
  extractUrls,
  loadMediaBlob,
} from "@/lib/chat-media";
import { buildTypingIndicatorText } from "@/lib/chat-utils";
import {
  buildGroupInviteUrl,
  DEFAULT_INVITE_FRIENDS,
  encodeGroupDescription,
  generateInviteCode,
  getOrInitGroupMeta,
  localizeGroupMember,
  localizeMemberDisplay,
  saveGroupMeta,
  type GroupJoinPolicy,
  type GroupJoinRequest,
  type GroupMember,
  type GroupMeta,
} from "@/lib/group-settings";
import { interpolate, type ChatI18n, type Locale } from "@/lib/i18n";
import { consumePendingQuickReplies } from "@/lib/smart-notifications";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import { playUiSound } from "@/lib/ui-sounds";
import { buildSeedMessages } from "./chat-conversation-seeds";
import {
  DEFAULT_GROUP_MEMBERS,
  describeMessagePreview,
  getNormalizedReactions,
  getSenderPalette,
  legacyMsgsStorageKey,
  msgsStorageKey,
  parseStoredPins,
  pinStorageKey,
  type ChatMeta,
  type ChatMsg,
  type ForwardTarget,
  type ReactionEntry,
} from "./chat-conversation-types";

type UseChatMessagesStateOptions = {
  chat: ChatMeta;
  userId: string | null;
  locale: Locale;
  conv: ChatI18n["conversation"];
  fallbackInitial: string;
  onlineOnlyLabel: string;
  onShowNotice: (msg: string) => void;
};

export function useChatMessagesState({
  chat,
  userId,
  locale,
  conv,
  fallbackInitial,
  onlineOnlyLabel,
  onShowNotice,
}: UseChatMessagesStateOptions) {
  const isLive = isSupabaseConfigured() && !!(chat.conversationId && userId);
  const {
    messages: liveRows,
    reactions: liveReactions,
    readByOthers,
    profiles: liveProfiles,
    loading: liveLoading,
  } = useLiveMessages(isLive ? (chat.conversationId ?? null) : null);

  const initialSeed = useMemo(() => buildSeedMessages(chat, locale), [chat, locale]);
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
      const updates: {
        id: string;
        imageDataUrl?: string;
        stickerDataUrl?: string;
        fileDataUrl?: string;
        audioUrl?: string;
      }[] = [];
      for (const m of localMsgs) {
        if (m.image?.mediaKey && !m.image.dataUrl) {
          const blobUrl = await loadMediaBlob(m.image.mediaKey);
          if (blobUrl) updates.push({ id: m.id, imageDataUrl: blobUrl });
        }
        if (m.sticker?.mediaKey && !m.sticker.dataUrl) {
          const blobUrl = await loadMediaBlob(m.sticker.mediaKey);
          if (blobUrl) updates.push({ id: m.id, stickerDataUrl: blobUrl });
        }
        if (m.file?.mediaKey && !m.file.dataUrl) {
          const blobUrl = await loadMediaBlob(m.file.mediaKey);
          if (blobUrl) updates.push({ id: m.id, fileDataUrl: blobUrl });
        }
        if (m.audio?.mediaKey && !m.audio.url) {
          const blobUrl = await loadMediaBlob(m.audio.mediaKey);
          if (blobUrl) updates.push({ id: m.id, audioUrl: blobUrl });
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
            sticker:
              u.stickerDataUrl && m.sticker
                ? { ...m.sticker, dataUrl: u.stickerDataUrl }
                : m.sticker,
            file: u.fileDataUrl && m.file ? { ...m.file, dataUrl: u.fileDataUrl } : m.file,
            audio: u.audioUrl && m.audio ? { ...m.audio, url: u.audioUrl } : m.audio,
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
  const [liveMediaLoaded, setLiveMediaLoaded] = useState<Record<string, boolean>>({});
  const [liveStarred, setLiveStarred] = useState<Record<string, boolean>>({});
  const [translating, setTranslating] = useState<string | null>(null);

  const translateSrv = useServerFn(translateText);

  const liveTypingNames = useConversationTyping(
    isLive ? (chat.conversationId ?? null) : null,
    userId,
  );
  const activeTypingLabel = buildTypingIndicatorText(liveTypingNames, !!chat.isGroup, locale);
  const lastTypingBroadcastRef = useRef(0);
  const isLocallyTypingRef = useRef(false);

  const emitTyping = useCallback(
    (active: boolean) => {
      if (!isLive || !chat.conversationId || !userId) return;
      const myName = liveProfiles[userId]?.display_name || conv.memberFallback;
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
    [chat.conversationId, conv.memberFallback, isLive, liveProfiles, userId],
  );

  useEffect(() => {
    return () => {
      emitTyping(false);
    };
  }, [emitTyping]);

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
          sticker: m.sticker?.mediaKey ? { ...m.sticker, dataUrl: "" } : m.sticker,
          file: m.file?.mediaKey ? { ...m.file, dataUrl: undefined } : m.file,
          audio: m.audio?.mediaKey ? { ...m.audio, url: "" } : m.audio,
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

  useEffect(() => {
    if (!isLive || !chat.conversationId || !userId || liveRows.length === 0) return;
    const incomingIds = liveRows
      .filter((r) => r.sender_id !== userId)
      .map((r) => r.id)
      .slice(-30);
    void markConversationRead(chat.conversationId, userId, incomingIds);
  }, [isLive, chat.conversationId, userId, liveRows]);

  const seedMsgMap = useMemo(
    () => new Map(initialSeed.messages.map((m) => [m.id, m])),
    [initialSeed.messages],
  );

  // Merge live Supabase messages or local fallback into unified ChatMsg[]
  const msgs = useMemo<ChatMsg[]>(() => {
    if (!isLive) {
      return localMsgs.map((m) => {
        const seed = seedMsgMap.get(m.id);
        const locSender = m.senderName
          ? localizeMemberDisplay(m.senderName, m.senderAvatar, locale)
          : null;
        const resolvedReply = m.replyTo
          ? (() => {
              const replySeed = seedMsgMap.get(m.replyTo.id);
              const locReplySender = m.replyTo.senderName
                ? localizeMemberDisplay(m.replyTo.senderName, undefined, locale).name
                : m.replyTo.senderName;
              return {
                ...m.replyTo,
                text:
                  seed?.replyTo?.id === m.replyTo.id
                    ? seed.replyTo.text
                    : replySeed && !m.replyTo.text.endsWith("...")
                      ? replySeed.text
                      : (seed?.replyTo?.text ?? replySeed?.text ?? m.replyTo.text),
                senderName: seed?.replyTo?.senderName ?? locReplySender,
              };
            })()
          : undefined;
        return {
          ...m,
          text: seed && !m.edited && !m.deleted ? seed.text : m.text,
          senderName: seed?.senderName ?? (locSender ? locSender.name : m.senderName),
          senderAvatar: seed?.senderAvatar ?? (locSender ? locSender.avatar : m.senderAvatar),
          replyTo: resolvedReply,
          pinned: pinnedIds.includes(m.id) || m.pinned,
        };
      });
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
      const senderName = fromMe ? undefined : senderProf?.display_name || conv.memberFallback;
      const hasMediaUrl = Boolean(r.media_url);
      const rawContent = r.content ?? "";
      const cleanText =
        hasMediaUrl &&
        r.message_type === "image" &&
        (rawContent.startsWith("[صورة:") || rawContent.startsWith("[Photo:"))
          ? ""
          : rawContent;
      return {
        id: r.id,
        from: fromMe ? "me" : "them",
        senderName,
        senderAvatar: fromMe
          ? undefined
          : senderProf?.avatar_url || senderName?.[0] || fallbackInitial,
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
        mediaLoaded: fromMe || !!liveMediaLoaded[r.id],
        image:
          r.message_type === "image" && r.media_url
            ? {
                dataUrl: r.media_url,
                name: rawContent || conv.photoAlt,
                sizeBytes: estimateDataUrlBytes(r.media_url),
                mime: extractDataUrlMime(r.media_url),
              }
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
                name: rawContent || conv.attachDoc,
                size: 0,
                mime: "application/octet-stream",
                dataUrl: r.media_url,
              }
            : undefined,
        replyTo: replyRow
          ? {
              id: replyRow.id,
              text: replyRow.is_deleted
                ? conv.deletedMsgText
                : (replyRow.content ?? conv.attachDoc),
              from: replyRow.sender_id === userId ? "me" : "them",
            }
          : undefined,
        translation: liveTranslations[r.id],
      };
    });
  }, [
    conv.attachDoc,
    conv.deletedMsgText,
    conv.memberFallback,
    conv.photoAlt,
    fallbackInitial,
    isLive,
    liveProfiles,
    liveReactions,
    liveRows,
    liveStarred,
    liveTranslations,
    liveViewed,
    liveMediaLoaded,
    localMsgs,
    locale,
    pinnedIds,
    readByOthers,
    seedMsgMap,
    userId,
  ]);

  const activePinnedMessages = useMemo(
    () => msgs.filter((m) => (pinnedIds.includes(m.id) || m.pinned) && !m.deleted),
    [msgs, pinnedIds],
  );
  const safePinCursor =
    activePinnedMessages.length > 0 ? pinCursor % activePinnedMessages.length : 0;
  const currentPinnedMsg =
    activePinnedMessages.length > 0 ? activePinnedMessages[safePinCursor] : undefined;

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

  const appendLocalMessage = useCallback((msg: ChatMsg) => {
    setLocalMsgs((prev) => [...prev, msg]);
  }, []);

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

  const toggleGroupPolicy = useCallback(() => {
    if (!groupMeta) return;
    const nextPolicy: GroupJoinPolicy = groupMeta.joinPolicy === "approval" ? "direct" : "approval";
    updateGroupMetaState((cur) => ({ ...cur, joinPolicy: nextPolicy }));
    void syncLiveGroupDescription(groupMeta.description || "", nextPolicy, groupMeta.inviteCode);
    appendSystemChip(
      nextPolicy === "approval" ? conv.notices.approvalSystemChip : conv.notices.directSystemChip,
    );
    onShowNotice(
      nextPolicy === "approval"
        ? conv.notices.approvalEnabledToast
        : conv.notices.directEnabledToast,
    );
  }, [
    appendSystemChip,
    conv.notices.approvalEnabledToast,
    conv.notices.approvalSystemChip,
    conv.notices.directEnabledToast,
    conv.notices.directSystemChip,
    groupMeta,
    onShowNotice,
    syncLiveGroupDescription,
    updateGroupMetaState,
  ]);

  const regenerateGroupCode = useCallback(() => {
    if (!groupMeta) return;
    const nextCode = generateInviteCode(chat.name || chat.id);
    updateGroupMetaState((cur) => ({ ...cur, inviteCode: nextCode }));
    void syncLiveGroupDescription(groupMeta.description || "", groupMeta.joinPolicy, nextCode);
    onShowNotice(conv.notices.inviteRegeneratedToast);
  }, [
    chat.id,
    chat.name,
    conv.notices.inviteRegeneratedToast,
    groupMeta,
    onShowNotice,
    syncLiveGroupDescription,
    updateGroupMetaState,
  ]);

  const copyGroupInvite = useCallback(
    async (mode: "code" | "link") => {
      const code = groupMeta?.inviteCode || chat.inviteCode || generateInviteCode(chat.id);
      const value = mode === "link" ? buildGroupInviteUrl(code) : code;
      try {
        await navigator.clipboard.writeText(value);
        onShowNotice(
          mode === "link" ? conv.notices.inviteLinkCopied : conv.notices.inviteCodeCopied,
        );
      } catch {
        onShowNotice(conv.notices.copyFailed);
      }
    },
    [
      chat.id,
      chat.inviteCode,
      conv.notices.copyFailed,
      conv.notices.inviteCodeCopied,
      conv.notices.inviteLinkCopied,
      groupMeta?.inviteCode,
      onShowNotice,
    ],
  );

  const handleApproveRequest = useCallback(
    (req: GroupJoinRequest) => {
      const locReq = localizeMemberDisplay(req.name, req.avatar, locale);
      updateGroupMetaState((cur) => {
        const members = cur.members ?? DEFAULT_GROUP_MEMBERS;
        const alreadyIn = members.some((m) => m.name === req.name || m.name === locReq.name);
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
      appendSystemChip(interpolate(conv.notices.approvedSystemChip, { name: locReq.name }));
      onShowNotice(interpolate(conv.notices.requestApprovedToast, { name: locReq.name }));
    },
    [
      appendSystemChip,
      conv.notices.approvedSystemChip,
      conv.notices.requestApprovedToast,
      locale,
      onShowNotice,
      updateGroupMetaState,
    ],
  );

  const handleDeclineRequest = useCallback(
    (req: GroupJoinRequest) => {
      const locReq = localizeMemberDisplay(req.name, req.avatar, locale);
      updateGroupMetaState((cur) => ({
        ...cur,
        pendingRequests: (cur.pendingRequests ?? []).filter((r) => r.id !== req.id),
      }));
      onShowNotice(interpolate(conv.notices.requestDeclinedToast, { name: locReq.name }));
    },
    [conv.notices.requestDeclinedToast, locale, onShowNotice, updateGroupMetaState],
  );

  const handleInviteFriend = useCallback(
    (friend: GroupMember) => {
      const locFriend = localizeGroupMember(friend, locale);
      updateGroupMetaState((cur) => {
        const members = cur.members ?? DEFAULT_GROUP_MEMBERS;
        if (members.some((m) => m.name === friend.name)) return cur;
        return {
          ...cur,
          members: [...members, friend],
        };
      });
      appendSystemChip(interpolate(conv.notices.addedSystemChip, { name: locFriend.name }));
      onShowNotice(interpolate(conv.notices.friendInvitedToast, { name: locFriend.name }));
    },
    [
      appendSystemChip,
      conv.notices.addedSystemChip,
      conv.notices.friendInvitedToast,
      locale,
      onShowNotice,
      updateGroupMetaState,
    ],
  );

  const submitTextOrEdit = useCallback(
    async ({
      rawText,
      editingMsg,
      replyTo,
      viewOnceNext,
    }: {
      rawText: string;
      editingMsg: ChatMsg | null;
      replyTo: ChatMsg | null;
      viewOnceNext: boolean;
    }): Promise<"edited" | "sent" | false> => {
      const t = rawText.trim();
      if (!t) return false;

      if (editingMsg) {
        if (isLive) {
          try {
            await editTextMessage(editingMsg.id, t);
          } catch {
            onShowNotice(conv.notices.editFailed);
            return false;
          }
        } else {
          setLocalMsgs((prev) =>
            prev.map((m) => (m.id === editingMsg.id ? { ...m, text: t, edited: true } : m)),
          );
        }
        emitTyping(false);
        return "edited";
      }

      if (isLive && chat.conversationId && userId) {
        try {
          await sendTextMessage(chat.conversationId, userId, t, replyTo?.id, viewOnceNext);
        } catch {
          onShowNotice(conv.notices.sendFailed);
          return false;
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
                text: describeMessagePreview(replyTo, conv),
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
      return "sent";
    },
    [chat.conversationId, conv, emitTyping, isLive, onShowNotice, userId],
  );

  const doTranslate = useCallback(
    async (id: string, source: string) => {
      setTranslating(id);
      try {
        const r = await translateSrv({
          data: { text: source, target: locale === "en" ? "English" : "ar", locale },
        });
        if (isLive) {
          setLiveTranslations((prev) => ({ ...prev, [id]: r.translated }));
        } else {
          setLocalMsgs((x) =>
            x.map((m) => (m.id === id ? { ...m, translation: r.translated } : m)),
          );
        }
      } catch {
        onShowNotice(conv.notices.translateFailed);
      } finally {
        setTranslating(null);
      }
    },
    [conv.notices.translateFailed, isLive, locale, onShowNotice, translateSrv],
  );

  const toggleReact = useCallback(
    async (id: string, emoji: string) => {
      playUiSound("react");
      if (isLive && userId) {
        try {
          await toggleMessageReaction(id, userId, emoji);
        } catch {
          onShowNotice(conv.notices.reactFailed);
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
    },
    [conv.notices.reactFailed, isLive, onShowNotice, userId],
  );

  const toggleStarMsg = useCallback(
    (msg: ChatMsg) => {
      const nextVal = !msg.starred;
      if (isLive) {
        setLiveStarred((prev) => ({ ...prev, [msg.id]: nextVal }));
      } else {
        setLocalMsgs((prev) => prev.map((m) => (m.id === msg.id ? { ...m, starred: nextVal } : m)));
      }
      onShowNotice(nextVal ? conv.notices.starredAdded : conv.notices.starredRemoved);
    },
    [conv.notices.starredAdded, conv.notices.starredRemoved, isLive, onShowNotice],
  );

  const togglePinMsg = useCallback(
    (msgId: string) => {
      const exists = pinnedIds.includes(msgId);
      setPinnedIds((cur) => (exists ? cur.filter((id) => id !== msgId) : [...cur, msgId]));
      onShowNotice(exists ? conv.notices.pinnedRemoved : conv.notices.pinnedAdded);
    },
    [conv.notices.pinnedAdded, conv.notices.pinnedRemoved, onShowNotice, pinnedIds],
  );

  const unpinMsg = useCallback(
    (msgId: string) => {
      setPinnedIds((cur) => cur.filter((id) => id !== msgId));
      onShowNotice(conv.notices.pinnedRemoved);
    },
    [conv.notices.pinnedRemoved, onShowNotice],
  );

  const handleDeleteMsg = useCallback(
    async (msg: ChatMsg) => {
      if (isLive) {
        try {
          await softDeleteMessage(msg.id);
        } catch {
          onShowNotice(conv.notices.deleteFailed);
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
                  sticker: undefined,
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
    },
    [conv.notices.deleteFailed, isLive, onShowNotice],
  );

  const forwardMessageToTarget = useCallback(
    async (copiedMsg: ChatMsg, target: ForwardTarget) => {
      const forwardedContent = copiedMsg.text || describeMessagePreview(copiedMsg, conv);
      if (target.conversationId && userId) {
        try {
          await sendTextMessage(target.conversationId, userId, forwardedContent);
          onShowNotice(interpolate(conv.notices.forwardedTo, { name: target.name }));
          return;
        } catch {
          onShowNotice(conv.notices.forwardFailed);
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
          sticker: copiedMsg.sticker,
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
        onShowNotice(interpolate(conv.notices.forwardedTo, { name: target.name }));
      } catch {
        onShowNotice(conv.notices.forwardSaveFailed);
      }
    },
    [chat.name, conv, onShowNotice, userId],
  );

  const markViewed = useCallback(
    (id: string) => {
      if (isLive) {
        setLiveViewed((prev) => ({ ...prev, [id]: true }));
        return;
      }
      setLocalMsgs((x) => x.map((m) => (m.id === id ? { ...m, viewed: true } : m)));
    },
    [isLive],
  );

  const markMediaLoaded = useCallback(
    (id: string) => {
      if (isLive) {
        setLiveMediaLoaded((prev) => ({ ...prev, [id]: true }));
        return;
      }
      setLocalMsgs((x) => x.map((m) => (m.id === id ? { ...m, mediaLoaded: true } : m)));
    },
    [isLive],
  );

  const clearChat = useCallback(() => {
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
    onShowNotice(conv.notices.chatCleared);
  }, [chat.id, conv.notices.chatCleared, isLive, onShowNotice]);

  const resolvedMembers = useMemo<GroupMember[]>(() => {
    if (isLive && Object.keys(liveProfiles).length > 0) {
      return Object.values(liveProfiles).map((p) => ({
        name: p.display_name,
        avatar: p.avatar_url || p.display_name[0] || fallbackInitial,
        role: p.id === userId ? conv.youLabel : p.is_online ? onlineOnlyLabel : undefined,
        color: getSenderPalette(p.display_name).bg,
      }));
    }
    const base = groupMeta?.members ?? chat.members ?? DEFAULT_GROUP_MEMBERS;
    return base.map((m) => localizeGroupMember(m, locale));
  }, [
    chat.members,
    conv.youLabel,
    fallbackInitial,
    groupMeta?.members,
    isLive,
    liveProfiles,
    locale,
    onlineOnlyLabel,
    userId,
  ]);

  const inviteableFriends = useMemo(() => {
    const existingNames = new Set(resolvedMembers.map((m) => m.name));
    return DEFAULT_INVITE_FRIENDS.map((f) => localizeGroupMember(f, locale)).filter(
      (f) => !existingNames.has(f.name),
    );
  }, [locale, resolvedMembers]);

  const pendingRequests = groupMeta?.pendingRequests ?? [];
  const activePolicy: GroupJoinPolicy = groupMeta?.joinPolicy ?? chat.joinPolicy ?? "direct";
  const activeInviteCode = groupMeta?.inviteCode ?? chat.inviteCode ?? "";
  const isGroupAdmin = chat.isAdmin !== false;

  return {
    isLive,
    liveLoading,
    msgs,
    unreadAnchorId,
    setUnreadAnchorId,
    pinnedIds,
    setPinCursor,
    activePinnedMessages,
    safePinCursor,
    currentPinnedMsg,
    mediaGalleryItems,
    linkTotalCount,
    docTotalCount,
    starredCount,
    groupMeta,
    resolvedMembers,
    inviteableFriends,
    pendingRequests,
    activePolicy,
    activeInviteCode,
    isGroupAdmin,
    activeTypingLabel,
    translating,
    emitTyping,
    appendLocalMessage,
    toggleGroupPolicy,
    regenerateGroupCode,
    copyGroupInvite,
    handleApproveRequest,
    handleDeclineRequest,
    handleInviteFriend,
    submitTextOrEdit,
    doTranslate,
    toggleReact,
    toggleStarMsg,
    togglePinMsg,
    unpinMsg,
    handleDeleteMsg,
    forwardMessageToTarget,
    markViewed,
    markMediaLoaded,
    clearChat,
  };
}
