import { Fragment, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BellOff,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Pin,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import { playUiSound } from "@/lib/ui-sounds";
import {
  estimateDataUrlBytes,
  extractUrls,
  formatFileSize,
  formatMediaFormatBadge,
  saveMediaBlob,
} from "@/lib/chat-media";
import { localizeMemberDisplay } from "@/lib/group-settings";
import { interpolate, useI18n } from "@/lib/i18n";
import { useScrollLock } from "@/hooks/useScrollLock";
import MediaLightbox, { type LightboxMediaItem } from "@/components/shared/MediaLightbox";
import MediaGalleryDrawer, { type VaultTab } from "./MediaGalleryDrawer";

const OtakaDropModal = lazy(() => import("@/components/drop/OtakaDropModal"));
import ChatInfoModal from "./ChatInfoModal";
import { ChatConfirmClearModal, ChatForwardModal } from "./ChatDialogs";
import {
  describeMessagePreview,
  formatRelativeRequestTime,
  getDateChipLabel,
  getNormalizedReactions,
  getSenderPalette,
  type ActiveTray,
  type ChatMeta,
  type ChatMsg,
  type ForwardTarget,
  type ReactionEntry,
} from "./chat-conversation-types";
import { ChatMessageRow } from "./ChatMessageRow";
import { ChatComposerBar } from "./ChatComposerBar";
import {
  ChatLocationPickerModal,
  ChatMessageActionSheet,
  ChatPendingImageModal,
} from "./ChatAttachmentModals";
import { ChatStickerCreatorModal } from "./ChatStickerCreatorModal";
import { useChatMessagesState } from "./useChatMessagesState";
import { useChatAttachments } from "./useChatAttachments";
import { useVoiceRecorder } from "./useVoiceRecorder";
import "./chat-header.css";
import "./chat-messages.css";
import "./chat-composer.css";
import "./chat-modals.css";

export type { ChatMeta, ChatMsg, ForwardTarget, ReactionEntry };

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
  const { locale, dict } = useI18n();
  const conv = dict.chat.conversation;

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

  const [activeTray, setActiveTray] = useState<ActiveTray>({ kind: "none" });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchIdx, setSearchIdx] = useState(0);
  const [highlightMsgId, setHighlightMsgId] = useState<string | null>(null);

  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [unreadBelow, setUnreadBelow] = useState(0);

  const showNotice = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const [dropOpen, setDropOpen] = useState(false);

  const closeTray = useCallback(() => {
    setActiveTray({ kind: "none" });
  }, []);

  const {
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
  } = useChatMessagesState({
    chat,
    userId,
    locale,
    conv,
    fallbackInitial: dict.chat.startModal.fallbackInitial,
    onlineOnlyLabel: dict.chat.startModal.onlineOnly,
    onShowNotice: showNotice,
  });

  const handleAttachmentAfterSend = useCallback(
    ({ clearText, clearViewOnce }: { clearText?: boolean; clearViewOnce?: boolean }) => {
      if (clearText) setText("");
      if (clearViewOnce) setViewOnceNext(false);
      setReplyTo(null);
      setUnreadAnchorId(null);
    },
    [setUnreadAnchorId],
  );

  const {
    pendingImage,
    setPendingImage,
    pendingStickerSrc,
    setPendingStickerSrc,
    lightboxState,
    setLightboxState,
    locationPickerOpen,
    setLocationPickerOpen,
    locationLabel,
    setLocationLabel,
    locatingGps,
    imageInputRef,
    stickerInputRef,
    fileInputRef,
    triggerPickImages,
    triggerPickSticker,
    handlePickImageFile,
    handlePickStickerFile,
    sendPendingImage,
    sendStickerMessage,
    handlePickDocumentFile,
    sendLocationMessage,
    handleShareLocation,
  } = useChatAttachments({
    chatId: chat.id,
    conversationId: chat.conversationId,
    userId,
    isLive,
    conv,
    text,
    replyTo,
    viewOnceNext,
    onLocalMessageAdded: appendLocalMessage,
    onAfterSend: handleAttachmentAfterSend,
    onCloseTray: closeTray,
    onShowNotice: showNotice,
  });

  const finalizeAudioMessage = useCallback(
    (url: string, duration: number, waveform: number[], mime?: string) => {
      const msgId = `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const mediaKey = url.startsWith("data:") ? `aud-blob-${chat.id}-${msgId}` : undefined;
      if (mediaKey) {
        void saveMediaBlob(mediaKey, url);
      }
      const m: ChatMsg = {
        id: msgId,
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
          mediaKey,
          mime,
        },
        replyTo: replyTo
          ? {
              id: replyTo.id,
              text: describeMessagePreview(replyTo, conv),
              from: replyTo.from,
              senderName: replyTo.senderName,
            }
          : undefined,
      };
      playUiSound("send");
      appendLocalMessage(m);
      setReplyTo(null);
      setUnreadAnchorId(null);
    },
    [appendLocalMessage, chat.id, conv, replyTo, setUnreadAnchorId],
  );

  const {
    recState,
    recSec,
    recLevels,
    recPreviewDuration,
    recPreviewWaveform,
    recPreviewPlaying,
    micError,
    clearMicError,
    startRecording,
    pauseOrResumeRecording,
    finishToPreview,
    sendDirectFromRecorder,
    cancelRecording,
    toggleRecPreviewPlayback,
    sendPreviewedAudio,
  } = useVoiceRecorder({
    notices: {
      micUnsupported: conv.notices.micUnsupported,
      micDenied: conv.notices.micDenied,
      micUnavailable: conv.notices.micUnavailable,
    },
    onFinalizeAudio: finalizeAudioMessage,
    onBeforeStart: closeTray,
  });

  const bodyRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const prevLenRef = useRef(msgs.length);
  const seenMsgIdsRef = useRef<Set<string> | null>(null);
  const justArrivedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const closeLightbox = useCallback(() => {
    setLightboxState((cur) => {
      if (cur?.viewOnceMsgId) markViewed(cur.viewOnceMsgId);
      return null;
    });
  }, [markViewed, setLightboxState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (lightboxState) {
        closeLightbox();
      } else if (pendingStickerSrc) {
        setPendingStickerSrc(null);
      } else if (pendingImage) {
        setPendingImage(null);
      } else if (locationPickerOpen) {
        setLocationPickerOpen(false);
      } else if (activeMsgId) {
        setActiveMsgId(null);
      } else if (forwardMsg) {
        setForwardMsg(null);
      } else if (confirmClear) {
        setConfirmClear(false);
      } else if (vaultTab) {
        setVaultTab(null);
      } else if (profileOpen) {
        setProfileOpen(false);
      } else if (invitePickerOpen) {
        setInvitePickerOpen(false);
      } else if (searchOpen) {
        setSearchOpen(false);
        setSearchQuery("");
      } else if (activeTray.kind !== "none") {
        setActiveTray({ kind: "none" });
      } else {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeMsgId,
    activeTray.kind,
    closeLightbox,
    confirmClear,
    forwardMsg,
    invitePickerOpen,
    lightboxState,
    locationPickerOpen,
    onClose,
    pendingImage,
    pendingStickerSrc,
    profileOpen,
    searchOpen,
    setLocationPickerOpen,
    setPendingImage,
    setPendingStickerSrc,
    vaultTab,
  ]);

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

  const sendOrSaveEdit = async () => {
    const result = await submitTextOrEdit({
      rawText: text,
      editingMsg,
      replyTo,
      viewOnceNext,
    });
    if (!result) return;
    if (result === "edited") {
      setEditingMsg(null);
      setText("");
      setActiveTray({ kind: "none" });
      return;
    }
    setText("");
    setReplyTo(null);
    setViewOnceNext(false);
    setActiveTray({ kind: "none" });
  };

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

  const handleCopy = async (msgText: string) => {
    setActiveMsgId(null);
    try {
      await navigator.clipboard.writeText(msgText);
      showNotice(conv.notices.copied);
    } catch {
      showNotice(conv.notices.copyFailed);
    }
  };

  const handleForwardTo = async (target: ForwardTarget) => {
    if (!forwardMsg) return;
    const copiedMsg = forwardMsg;
    setForwardMsg(null);
    await forwardMessageToTarget(copiedMsg, target);
  };

  const openChatGallery = useCallback(
    (targetMsg: ChatMsg) => {
      if (!targetMsg.image?.dataUrl) return;
      const eligible = msgs.filter(
        (m) =>
          m.kind !== "system" &&
          !m.deleted &&
          !m.viewOnce &&
          Boolean(m.image?.dataUrl) &&
          (m.from === "me" || !!m.mediaLoaded || m.id === targetMsg.id),
      );
      const sourceList = eligible.length > 0 ? eligible : [targetMsg];
      const items: LightboxMediaItem[] = sourceList.map((m) => {
        const img = m.image!;
        const bytes = img.sizeBytes ?? estimateDataUrlBytes(img.dataUrl);
        const fmtBadge = formatMediaFormatBadge(img.mime, img.name, img.dataUrl);
        const metaBadge = bytes > 0 ? `${formatFileSize(bytes)} · ${fmtBadge}` : fmtBadge;
        return {
          src: img.dataUrl,
          alt: m.text || img.name || conv.photoAlt,
          label: m.text || img.name || conv.sharedPhotoAlt,
          metaBadge,
        };
      });
      const initialIndex = Math.max(
        0,
        sourceList.findIndex((m) => m.id === targetMsg.id),
      );
      setLightboxState({
        items,
        initialIndex,
        allowDownload: true,
      });
    },
    [conv.photoAlt, conv.sharedPhotoAlt, msgs, setLightboxState],
  );

  const openViewOnceLightbox = useCallback(
    (targetMsg: ChatMsg) => {
      if (!targetMsg.image?.dataUrl || targetMsg.viewed) return;
      setLightboxState({
        items: [
          {
            src: targetMsg.image.dataUrl,
            alt: targetMsg.text || targetMsg.image.name || conv.photoAlt,
            label: targetMsg.text || undefined,
          },
        ],
        initialIndex: 0,
        allowDownload: false,
        viewOnceMsgId: targetMsg.id,
        viewOnceNotice: conv.viewOnceBadge,
      });
    },
    [conv.photoAlt, conv.viewOnceBadge, setLightboxState],
  );

  const fmt = (ts: number) =>
    new Date(ts).toLocaleTimeString(locale === "en" ? "en-US" : "ar-EG", {
      hour: "numeric",
      minute: "2-digit",
    });

  const statusText = activeTypingLabel
    ? activeTypingLabel
    : chat.isGroup
      ? interpolate(conv.groupStatus, {
          count: resolvedMembers.length,
          policy: activePolicy === "approval" ? conv.policyApprovalShort : conv.policyOpenShort,
        })
      : chat.online
        ? conv.onlineNow
        : conv.lastSeenRecently;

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
    <div className="ogc-root">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="ogc-hidden-input"
        onChange={(e) => void handlePickImageFile(e)}
        aria-hidden="true"
      />
      <input
        ref={stickerInputRef}
        type="file"
        accept="image/*"
        className="ogc-hidden-input"
        onChange={(e) => void handlePickStickerFile(e)}
        aria-hidden="true"
      />
      <input
        ref={fileInputRef}
        type="file"
        className="ogc-hidden-input"
        onChange={(e) => void handlePickDocumentFile(e)}
        aria-hidden="true"
      />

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
              aria-label={conv.closeSearchAria}
            >
              <ArrowRight size={20} className="ogd-rtl-flip" />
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
                placeholder={conv.searchPlaceholder}
                aria-label={conv.searchInputAria}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="ogc-search-clear-btn"
                  onClick={() => setSearchQuery("")}
                  aria-label={conv.clearTextAria}
                >
                  <X size={14} />
                </button>
              )}
            </div>
            {searchQuery.trim() && (
              <span className="ogc-search-count">
                {searchMatches.length > 0
                  ? `${searchIdx + 1}/${searchMatches.length}`
                  : conv.noResults}
              </span>
            )}
            <button
              type="button"
              className="ogc-search-nav"
              onClick={() => stepSearch(-1)}
              disabled={searchMatches.length === 0}
              aria-label={conv.prevMatchAria}
            >
              <ChevronUp size={16} />
            </button>
            <button
              type="button"
              className="ogc-search-nav"
              onClick={() => stepSearch(1)}
              disabled={searchMatches.length === 0}
              aria-label={conv.nextMatchAria}
            >
              <ChevronDown size={16} />
            </button>
          </div>
        ) : (
          <>
            <button type="button" className="ogc-back" onClick={onClose} aria-label={conv.backAria}>
              <ArrowRight size={20} className="ogd-rtl-flip" />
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
                  {isPinned && (
                    <Pin size={12} className="ogc-pin-icon" aria-label={conv.pinnedAria} />
                  )}
                  {chat.muted && (
                    <BellOff size={12} className="ogc-muted-icon" aria-label={conv.mutedAria} />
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
              aria-label={conv.searchInChatAria}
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
              aria-label={chat.isGroup ? conv.groupDetailsAria : conv.chatDetailsAria}
              aria-expanded={profileOpen}
            >
              <MoreVertical size={18} />
              {chat.isGroup && isGroupAdmin && pendingRequests.length > 0 && (
                <span
                  className="ogc-more-dot"
                  aria-label={interpolate(conv.pendingBadgeAria, {
                    count: pendingRequests.length,
                  })}
                />
              )}
            </button>
          </>
        )}
      </header>

      {chat.isGroup && isGroupAdmin && pendingRequests.length > 0 && (
        <button type="button" className="ogc-pending-banner" onClick={() => setProfileOpen(true)}>
          <UserCheck size={15} className="ogc-pending-ico" />
          <span className="ogc-pending-txt">
            {pendingRequests.length === 1
              ? interpolate(conv.pendingBannerSingle, {
                  name: localizeMemberDisplay(
                    pendingRequests[0].name,
                    pendingRequests[0].avatar,
                    locale,
                  ).name,
                })
              : interpolate(conv.pendingBannerPlural, { count: pendingRequests.length })}
          </span>
          <span className="ogc-pending-cta">{conv.reviewCta}</span>
        </button>
      )}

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
              <span>{conv.pinnedBannerTitle}</span>
              {activePinnedMessages.length > 1 && (
                <span className="ogc-pinned-count">
                  {safePinCursor + 1}/{activePinnedMessages.length}
                </span>
              )}
            </strong>
            <span>{describeMessagePreview(currentPinnedMsg, conv)}</span>
          </div>
          <button
            type="button"
            className="ogc-pinned-unpin"
            onClick={(e) => {
              e.stopPropagation();
              unpinMsg(currentPinnedMsg.id);
            }}
            aria-label={conv.unpinAria}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="ogc-body" ref={bodyRef} onScroll={handleBodyScroll}>
        {isLive && liveLoading && msgs.length === 0 ? (
          <div className="ogc-empty">{conv.loadingChat}</div>
        ) : msgs.length === 0 ? (
          <div className="ogc-empty">{conv.emptyChat}</div>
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
                      <span>{getDateChipLabel(m.ts, locale, conv.today, conv.yesterday)}</span>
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
                    <span>{getDateChipLabel(m.ts, locale, conv.today, conv.yesterday)}</span>
                  </div>
                )}
                {showUnreadSep && (
                  <div className="ogc-unread-sep">
                    <span>{conv.unreadSeparator}</span>
                  </div>
                )}
                <ChatMessageRow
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
                  onOpenImage={() => openChatGallery(m)}
                  onOpenViewOnce={() => openViewOnceLightbox(m)}
                  onLoadMedia={() => markMediaLoaded(m.id)}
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

      {showScrollBtn && (
        <button
          type="button"
          className={`ogc-scroll-fab ${unreadBelow > 0 ? "has-unread" : ""}`}
          onClick={() => {
            endRef.current?.scrollIntoView({ behavior: "smooth" });
            setUnreadBelow(0);
          }}
          aria-label={conv.scrollBottomAria}
        >
          <ChevronDown size={20} />
          {unreadBelow > 0 && (
            <span className="ogc-scroll-badge">{unreadBelow > 99 ? "99+" : unreadBelow}</span>
          )}
        </button>
      )}

      <ChatComposerBar
        chatName={chat.name}
        text={text}
        editingMsg={editingMsg}
        replyTo={replyTo}
        viewOnceNext={viewOnceNext}
        draftUrl={draftUrl}
        locatingGps={locatingGps}
        micError={micError}
        recState={recState}
        recSec={recSec}
        recLevels={recLevels}
        recPreviewDuration={recPreviewDuration}
        recPreviewWaveform={recPreviewWaveform}
        recPreviewPlaying={recPreviewPlaying}
        activeTray={activeTray}
        inputRef={inputRef}
        onClearMicError={clearMicError}
        onStartRecording={() => void startRecording()}
        onCancelReplyOrEdit={() => {
          setReplyTo(null);
          if (editingMsg) {
            setEditingMsg(null);
            setText("");
          }
        }}
        onPickImageClick={() => triggerPickImages(false)}
        onPickStickerClick={triggerPickSticker}
        onPickFileClick={() => fileInputRef.current?.click()}
        onShareLocation={handleShareLocation}
        onToggleViewOnce={() => {
          const next = !viewOnceNext;
          setViewOnceNext(next);
          setActiveTray({ kind: "none" });
          showNotice(next ? conv.viewOnceEnabledToast : conv.viewOnceDisabledToast);
        }}
        onOpenDropClick={() => {
          setActiveTray({ kind: "none" });
          setDropOpen(true);
        }}
        onSetActiveTray={setActiveTray}
        onInputChange={handleInputChange}
        onEmitTypingFalse={() => emitTyping(false)}
        onSendOrSaveEdit={() => void sendOrSaveEdit()}
        onCancelViewOnce={() => setViewOnceNext(false)}
        onCancelRecording={cancelRecording}
        onPauseOrResumeRecording={pauseOrResumeRecording}
        onFinishToPreview={finishToPreview}
        onSendDirectFromRecorder={sendDirectFromRecorder}
        onToggleRecPreviewPlayback={toggleRecPreviewPlayback}
        onSendPreviewedAudio={sendPreviewedAudio}
        onEmojiPicked={handleEmojiPicked}
        onSelectSticker={(sticker) => {
          setActiveTray({ kind: "none" });
          void sendStickerMessage(sticker);
        }}
      />

      {pendingImage && (
        <ChatPendingImageModal
          pendingImage={pendingImage}
          onClose={() => setPendingImage(null)}
          onChange={setPendingImage}
          onAddMore={() => triggerPickImages(true)}
          onSend={() => void sendPendingImage()}
        />
      )}

      {pendingStickerSrc && (
        <ChatStickerCreatorModal
          sourceDataUrl={pendingStickerSrc}
          onClose={() => setPendingStickerSrc(null)}
          onChangePhoto={() => stickerInputRef.current?.click()}
          onSavedOnly={() => {
            setPendingStickerSrc(null);
            showNotice(conv.notices.stickerSaved);
          }}
          onSaveAndSend={(sticker) => {
            setPendingStickerSrc(null);
            showNotice(conv.notices.stickerSaved);
            void sendStickerMessage(sticker);
          }}
        />
      )}

      {locationPickerOpen && (
        <ChatLocationPickerModal
          locationLabel={locationLabel}
          onChangeLabel={setLocationLabel}
          onClose={() => setLocationPickerOpen(false)}
          onSelectLocation={(loc) => void sendLocationMessage(loc)}
        />
      )}

      {dropOpen && (
        <Suspense fallback={null}>
          <OtakaDropModal open={dropOpen} onClose={() => setDropOpen(false)} initialMode="send" />
        </Suspense>
      )}

      {lightboxState && (
        <MediaLightbox
          src={null}
          items={lightboxState.items}
          initialIndex={lightboxState.initialIndex}
          allowDownload={lightboxState.allowDownload}
          viewOnceNotice={lightboxState.viewOnceNotice}
          onClose={closeLightbox}
        />
      )}

      {activeMsg && (
        <ChatMessageActionSheet
          activeMsg={activeMsg}
          chatName={chat.name}
          activeMsgReactions={activeMsgReactions}
          activeMsgPinned={activeMsgPinned}
          canForward={forwardTargets.length > 0}
          fmt={fmt}
          onClose={() => setActiveMsgId(null)}
          onToggleReact={(em) => {
            setActiveMsgId(null);
            setActiveTray({ kind: "none" });
            void toggleReact(activeMsg.id, em);
          }}
          onMoreEmoji={() => {
            const id = activeMsg.id;
            setActiveMsgId(null);
            setActiveTray({ kind: "emoji", target: id });
          }}
          onReply={() => {
            setEditingMsg(null);
            setReplyTo(activeMsg);
            setActiveMsgId(null);
            inputRef.current?.focus();
          }}
          onCopy={() => void handleCopy(activeMsg.text)}
          onToggleStar={() => {
            setActiveMsgId(null);
            toggleStarMsg(activeMsg);
          }}
          onForward={() => {
            setForwardMsg(activeMsg);
            setActiveMsgId(null);
          }}
          onEdit={() => {
            setReplyTo(null);
            setEditingMsg(activeMsg);
            setText(activeMsg.text);
            setActiveMsgId(null);
            setTimeout(() => inputRef.current?.focus(), 40);
          }}
          onTogglePin={() => {
            setActiveMsgId(null);
            togglePinMsg(activeMsg.id);
          }}
          onTranslate={() => {
            setActiveMsgId(null);
            void doTranslate(activeMsg.id, activeMsg.text);
          }}
          onDelete={() => {
            setActiveMsgId(null);
            void handleDeleteMsg(activeMsg);
          }}
        />
      )}

      <ChatForwardModal
        forwardMsg={forwardMsg}
        forwardTargets={forwardTargets}
        onClose={() => setForwardMsg(null)}
        onForwardTo={(ft) => void handleForwardTo(ft)}
      />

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
          showNotice(isPinned ? conv.notices.unpinnedChatToast : conv.notices.pinnedChatToast);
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
        formatRelativeRequestTime={(ts) => formatRelativeRequestTime(ts, locale)}
      />

      {vaultTab && (
        <MediaGalleryDrawer
          msgs={msgs}
          initialTab={vaultTab}
          pinnedIds={pinnedIds}
          onJumpToMsg={(msgId) => scrollToMessage(msgId)}
          onClose={() => setVaultTab(null)}
        />
      )}

      <ChatConfirmClearModal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          clearChat();
          setConfirmClear(false);
        }}
      />

      {toastMsg && (
        <div className="ogc-toast" role="status">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
