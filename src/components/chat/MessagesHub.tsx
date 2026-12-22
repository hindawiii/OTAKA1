import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  Ban,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  CheckSquare,
  Mail,
  MoreVertical,
  Pin,
  Plus,
  Radio,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { updateParticipantFlags, useLiveTypingMap, type LiveChat } from "@/hooks/useChatData";
import { buildTypingIndicatorText } from "@/lib/chat-utils";
import { interpolate, useI18n } from "@/lib/i18n";
import { MessagesSectionIcon } from "../shared/SectionIcons";
import type { ChatMeta } from "./ChatConversation";
import {
  INITIAL_CHATS,
  localizeChatThread,
  type ChatFlagsEntry,
  type ChatFlagsMap,
  type ChatThreadItem,
} from "./chat-seeds";
import "./messages-hub.css";

const OtakaDropModal = lazy(() => import("../drop/OtakaDropModal"));

type FilterTab = "all" | "unread" | "groups" | "pinned";

type MessagesHubProps = {
  userId: string | null;
  liveChats: LiveChat[];
  chatFlags: ChatFlagsMap;
  onUpdateFlags: (updater: (prev: ChatFlagsMap) => ChatFlagsMap) => void;
  onOpenChat: (chat: ChatMeta & { conversationId?: string }) => void;
  onOpenNewChat: () => void;
};

type ToastState = {
  message: string;
  prevSnapshot: ChatFlagsMap;
};

function findMessageSnippet(chatId: string, query: string): string | null {
  if (typeof window === "undefined" || !query) return null;
  const qLower = query.toLowerCase();
  const keys = [`ogd:chat:msgs:v2:${chatId}`, `ogd:chat:msgs:${chatId}`];
  for (const key of keys) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const msgs = JSON.parse(raw) as { text?: string; deleted?: boolean }[];
      for (let i = msgs.length - 1; i >= 0; i--) {
        const m = msgs[i];
        if (m && !m.deleted && m.text && m.text.toLowerCase().includes(qLower)) {
          return m.text;
        }
      }
    } catch {
      /* ignore storage errors */
    }
  }
  return null;
}

export default function MessagesHub({
  userId,
  liveChats,
  chatFlags,
  onUpdateFlags,
  onOpenChat,
  onOpenNewChat,
}: MessagesHubProps) {
  const { locale, dict } = useI18n();
  const h = dict.chat.hub;

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [archiveView, setArchiveView] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [menuOpenUp, setMenuOpenUp] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [dropOpen, setDropOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const pressTimerRef = useRef<number | null>(null);
  const pressStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef(false);
  const suppressContextUntilRef = useRef(0);

  const allThreads = useMemo<ChatThreadItem[]>(() => {
    const liveItems: ChatThreadItem[] = liveChats.map((lc) => ({
      id: lc.id,
      type: lc.type,
      name: lc.name,
      avatar: lc.avatar,
      color: lc.color,
      online: lc.online,
      preview: lc.preview || dict.chat.conversation.emptyChat,
      time: lc.time,
      badge: lc.badge,
      isGroup: lc.isGroup,
      conversationId: lc.id,
      description: lc.description,
      joinPolicy: lc.joinPolicy,
      inviteCode: lc.inviteCode,
      isAdmin: lc.isAdmin,
      isLive: true,
    }));

    const liveIds = new Set(liveItems.map((i) => i.id));
    const seeded = INITIAL_CHATS.filter((c) => !liveIds.has(c.id)).map((c) =>
      localizeChatThread(c, locale),
    );
    return [...liveItems, ...seeded];
  }, [dict.chat.conversation.emptyChat, liveChats, locale]);

  const liveConversationIds = useMemo(() => liveChats.map((c) => c.id), [liveChats]);
  const typingByConv = useLiveTypingMap(liveConversationIds, userId);

  const getEffectiveFlags = useCallback(
    (c: ChatThreadItem): ChatFlagsEntry & { unread: boolean } => {
      const liveSource = c.isLive ? liveChats.find((l) => l.id === c.id) : undefined;
      const local = chatFlags[c.id] || {};
      const pinned = local.pinned !== undefined ? local.pinned : !!liveSource?.isPinned;
      const muted = local.muted !== undefined ? local.muted : !!liveSource?.isMuted;
      const archived = local.archived !== undefined ? local.archived : !!liveSource?.isArchived;
      const blocked = !!local.blocked;
      const deleted = !!local.deleted;
      const hasBadge = !!c.badge && !local.readCleared;
      const unread = !archived && !deleted && (!!local.manualUnread || hasBadge);
      return {
        pinned,
        muted,
        archived,
        blocked,
        deleted,
        manualUnread: local.manualUnread,
        readCleared: local.readCleared,
        unread,
      };
    },
    [chatFlags, liveChats],
  );

  const visibleThreads = useMemo(
    () => allThreads.filter((c) => !getEffectiveFlags(c).deleted && !getEffectiveFlags(c).blocked),
    [allThreads, getEffectiveFlags],
  );

  const archivedThreads = useMemo(
    () => visibleThreads.filter((c) => getEffectiveFlags(c).archived),
    [visibleThreads, getEffectiveFlags],
  );

  const activeThreads = useMemo(
    () => visibleThreads.filter((c) => !getEffectiveFlags(c).archived),
    [visibleThreads, getEffectiveFlags],
  );

  const totalUnreadCount = useMemo(
    () => activeThreads.filter((c) => getEffectiveFlags(c).unread).length,
    [activeThreads, getEffectiveFlags],
  );

  useEffect(() => {
    if (archiveView && archivedThreads.length === 0) {
      setArchiveView(false);
    }
  }, [archiveView, archivedThreads.length]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    };
  }, []);

  const showUndoToast = useCallback((message: string, prevSnapshot: ChatFlagsMap) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, prevSnapshot });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 5000);
  }, []);

  const applyBatchFlag = useCallback(
    (
      ids: string[],
      buildPatch: (current: ChatFlagsEntry & { unread: boolean }) => ChatFlagsEntry,
      undoMessage?: string,
    ) => {
      const targetThreads = allThreads.filter((t) => ids.includes(t.id));
      let snapshotForUndo: ChatFlagsMap = {};

      onUpdateFlags((prev) => {
        snapshotForUndo = { ...prev };
        const next: ChatFlagsMap = { ...prev };
        for (const thread of targetThreads) {
          const eff = getEffectiveFlags(thread);
          const patch = buildPatch(eff);
          next[thread.id] = { ...next[thread.id], ...patch };
          if (thread.isLive && userId) {
            const dbPatch: { is_pinned?: boolean; is_muted?: boolean; is_archived?: boolean } = {};
            if (patch.pinned !== undefined) dbPatch.is_pinned = patch.pinned;
            if (patch.muted !== undefined) dbPatch.is_muted = patch.muted;
            if (patch.archived !== undefined) dbPatch.is_archived = patch.archived;
            if (Object.keys(dbPatch).length > 0) {
              updateParticipantFlags(thread.id, userId, dbPatch).catch(() => {
                /* ignore sync error; local state remains intact */
              });
            }
          }
        }
        return next;
      });

      if (undoMessage) {
        showUndoToast(undoMessage, snapshotForUndo);
      }
      setMenuId(null);
      setSelectedIds([]);
    },
    [allThreads, getEffectiveFlags, onUpdateFlags, showUndoToast, userId],
  );

  const handleUndo = () => {
    if (!toast) return;
    const prevSnapshot = toast.prevSnapshot;
    onUpdateFlags(() => prevSnapshot);
    if (userId) {
      allThreads
        .filter((t) => t.isLive)
        .forEach((t) => {
          const f = prevSnapshot[t.id];
          if (f) {
            updateParticipantFlags(t.id, userId, {
              is_pinned: !!f.pinned,
              is_muted: !!f.muted,
              is_archived: !!f.archived,
            }).catch(() => {
              /* ignore sync error */
            });
          }
        });
    }
    setToast(null);
  };

  const qNorm = query.trim().toLowerCase();

  const displayedList = useMemo(() => {
    const base = archiveView ? archivedThreads : activeThreads;
    const filtered = base
      .map((c) => {
        const flags = getEffectiveFlags(c);
        const snippet = qNorm ? findMessageSnippet(c.id, qNorm) : null;
        return { chat: c, flags, snippet };
      })
      .filter(({ chat, flags, snippet }) => {
        if (!archiveView) {
          if (filterTab === "unread" && !flags.unread) return false;
          if (filterTab === "groups" && chat.type !== "group") return false;
          if (filterTab === "pinned" && !flags.pinned) return false;
        }
        if (!qNorm) return true;
        return (
          chat.name.toLowerCase().includes(qNorm) ||
          chat.preview.toLowerCase().includes(qNorm) ||
          (chat.description && chat.description.toLowerCase().includes(qNorm)) ||
          snippet !== null
        );
      });

    return filtered.sort((a, b) => Number(!!b.flags.pinned) - Number(!!a.flags.pinned));
  }, [activeThreads, archivedThreads, archiveView, filterTab, getEffectiveFlags, qNorm]);

  const selectionMode = selectedIds.length > 0;

  const toggleSelect = (id: string) => {
    setMenuId(null);
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const startLongPress = (id: string, x: number, y: number) => {
    longPressTriggeredRef.current = false;
    pressStartPosRef.current = { x, y };
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    pressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      suppressContextUntilRef.current = Date.now() + 850;
      setMenuId(null);
      setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }, 440);
  };

  const moveLongPress = (x: number, y: number) => {
    if (!pressStartPosRef.current || !pressTimerRef.current) return;
    const dx = Math.abs(x - pressStartPosRef.current.x);
    const dy = Math.abs(y - pressStartPosRef.current.y);
    if (dx > 8 || dy > 8) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  const cancelLongPress = () => {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    pressStartPosRef.current = null;
  };

  const selectedStates = useMemo(() => {
    const items = allThreads.filter((t) => selectedIds.includes(t.id));
    const flags = items.map((i) => getEffectiveFlags(i));
    return {
      allPinned: flags.length > 0 && flags.every((f) => f.pinned),
      allMuted: flags.length > 0 && flags.every((f) => f.muted),
      allArchived: flags.length > 0 && flags.every((f) => f.archived),
      anyUnread: flags.some((f) => f.unread),
    };
  }, [allThreads, selectedIds, getEffectiveFlags]);

  const handleOpenRow = (c: ChatThreadItem) => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (selectionMode) {
      toggleSelect(c.id);
      return;
    }
    setMenuId(null);
    onUpdateFlags((prev) => ({
      ...prev,
      [c.id]: { ...prev[c.id], manualUnread: false, readCleared: true },
    }));
    const flags = getEffectiveFlags(c);
    onOpenChat({
      id: c.id,
      name: c.name,
      avatar: c.avatar,
      color: c.color,
      online: c.online,
      muted: flags.muted,
      isPinned: flags.pinned,
      isGroup: c.type === "group",
      conversationId: c.conversationId,
      description: c.description,
      joinPolicy: c.joinPolicy,
      inviteCode: c.inviteCode,
      isAdmin: c.isAdmin,
    });
  };

  const openMenuForRow = (id: string, anchorRect: DOMRect) => {
    const isDesktop = window.innerWidth >= 1024;
    const bottomReserve = isDesktop ? 24 : 96;
    const topReserve = 76;
    const spaceBelow = window.innerHeight - anchorRect.bottom - bottomReserve;
    const spaceAbove = anchorRect.top - topReserve;
    setMenuOpenUp(spaceBelow < 235 && spaceAbove > spaceBelow);
    setMenuId(id);
  };

  const toggleSearch = () => {
    if (searchOpen || query) {
      setSearchOpen(false);
      setQuery("");
    } else {
      setSearchOpen(true);
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  };

  const isSearchVisible = searchOpen || query.length > 0;
  const showArchiveRow =
    !archiveView && !selectionMode && filterTab === "all" && !qNorm && archivedThreads.length > 0;

  return (
    <div className="mhub-shell">
      {!selectionMode && menuId && (
        <div className="mhub-menu-backdrop" onClick={() => setMenuId(null)} />
      )}

      {/* Single Active Bar: Selection Contextual Bar OR Archive Header OR Main Header */}
      {selectionMode ? (
        <div className="mhub-selection-bar" role="toolbar" aria-label={h.selectionToolbarAria}>
          <div className="mhub-sel-start">
            <button
              type="button"
              className="mhub-sel-icon-btn"
              onClick={() => setSelectedIds([])}
              aria-label={h.clearSelectionAria}
            >
              <X size={18} />
            </button>
            <span className="mhub-sel-count">
              {interpolate(h.selectedCount, { count: selectedIds.length })}
            </span>
            <button
              type="button"
              className="mhub-sel-all-btn"
              onClick={() => {
                const allIds = displayedList.map((d) => d.chat.id);
                setSelectedIds(selectedIds.length === allIds.length ? [] : allIds);
              }}
            >
              <CheckSquare size={15} />
              <span>
                {selectedIds.length === displayedList.length ? h.unselectAll : h.selectAll}
              </span>
            </button>
          </div>

          <div className="mhub-sel-actions">
            <button
              type="button"
              className="mhub-sel-icon-btn"
              title={selectedStates.allPinned ? h.unpin : h.pin}
              aria-label={selectedStates.allPinned ? h.unpin : h.pin}
              onClick={() =>
                applyBatchFlag(selectedIds, () => ({ pinned: !selectedStates.allPinned }))
              }
            >
              <Pin size={17} />
            </button>
            <button
              type="button"
              className="mhub-sel-icon-btn"
              title={selectedStates.allMuted ? h.unmute : h.mute}
              aria-label={selectedStates.allMuted ? h.unmute : h.mute}
              onClick={() =>
                applyBatchFlag(selectedIds, () => ({ muted: !selectedStates.allMuted }))
              }
            >
              {selectedStates.allMuted ? <Bell size={17} /> : <BellOff size={17} />}
            </button>
            <button
              type="button"
              className="mhub-sel-icon-btn"
              title={selectedStates.anyUnread ? h.markRead : h.markUnread}
              aria-label={selectedStates.anyUnread ? h.markRead : h.markUnread}
              onClick={() =>
                applyBatchFlag(selectedIds, () =>
                  selectedStates.anyUnread
                    ? { manualUnread: false, readCleared: true }
                    : { manualUnread: true },
                )
              }
            >
              {selectedStates.anyUnread ? <CheckCheck size={17} /> : <Mail size={17} />}
            </button>
            <button
              type="button"
              className="mhub-sel-icon-btn"
              title={selectedStates.allArchived ? h.unarchive : h.archive}
              aria-label={selectedStates.allArchived ? h.unarchive : h.archive}
              onClick={() =>
                applyBatchFlag(
                  selectedIds,
                  () => ({ archived: !selectedStates.allArchived }),
                  selectedStates.allArchived ? h.unarchivedToast : h.archivedToast,
                )
              }
            >
              {selectedStates.allArchived ? <ArchiveRestore size={17} /> : <Archive size={17} />}
            </button>
            <button
              type="button"
              className="mhub-sel-icon-btn danger"
              title={h.deleteSelected}
              aria-label={h.deleteSelected}
              onClick={() =>
                applyBatchFlag(selectedIds, () => ({ deleted: true }), h.deletedSelectedToast)
              }
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      ) : archiveView ? (
        <div className="mhub-archive-header">
          <button
            type="button"
            className="mhub-back-btn"
            onClick={() => {
              setArchiveView(false);
              setQuery("");
              setSearchOpen(false);
            }}
            aria-label={h.backToChatsAria}
          >
            <ArrowRight size={18} className="ogd-rtl-flip" />
            <span>{h.archivedHeaderTitle}</span>
          </button>
          <div className="mhub-archive-end">
            <span className="mhub-archive-meta">
              {interpolate(h.archivedCount, { count: archivedThreads.length })}
            </span>
            <button
              type="button"
              className={`mhub-search-toggle ${isSearchVisible ? "active" : ""}`}
              onClick={toggleSearch}
              aria-label={isSearchVisible ? h.closeSearchAria : h.searchArchivedAria}
              aria-expanded={isSearchVisible}
            >
              {isSearchVisible ? <X size={16} /> : <Search size={16} />}
            </button>
          </div>
        </div>
      ) : (
        <div className="mhub-header-row">
          <div className="mhub-title-wrap">
            <h2>
              <MessagesSectionIcon active size={24} className="mhub-title-icon" />
              <span>{h.title}</span>
            </h2>
            {totalUnreadCount > 0 && (
              <span className="mhub-total-unread">
                {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
              </span>
            )}
          </div>
          <div className="mhub-header-actions">
            <button
              type="button"
              className="mhub-drop-btn"
              onClick={() => setDropOpen(true)}
              aria-label={dict.dashboard.drop.openAria}
              title={dict.dashboard.drop.openTitle}
            >
              <Radio size={16} />
              <span>{dict.dashboard.drop.shortLabel}</span>
            </button>
            <button
              type="button"
              className="mhub-new-btn"
              onClick={onOpenNewChat}
              aria-label={h.startNewChatAria}
            >
              <span className="mhub-new-plus" aria-hidden="true">
                <Plus size={13} strokeWidth={3} />
              </span>
              <span>{h.newChatLabel}</span>
            </button>
          </div>
        </div>
      )}

      {/* Unified Compact Filter Row + Collapsible Smart Search Toggle */}
      {!archiveView && !selectionMode && (
        <div className="mhub-toolbar-row">
          <div
            className="mhub-filters otk-fit-tabs otk-fit-tabs-fluid"
            role="tablist"
            aria-label={h.filtersAria}
          >
            {(
              [
                { id: "all", label: h.tabs.all },
                { id: "unread", label: h.tabs.unread, count: totalUnreadCount },
                { id: "groups", label: h.tabs.groups },
                { id: "pinned", label: h.tabs.pinned },
              ] as { id: FilterTab; label: string; count?: number }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={filterTab === t.id}
                className={`mhub-filter-btn ${filterTab === t.id ? "active" : ""}`}
                onClick={() => setFilterTab(t.id)}
              >
                <span>{t.label}</span>
                {t.count !== undefined && t.count > 0 && (
                  <span className="mhub-filter-count">{t.count}</span>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`mhub-search-toggle ${isSearchVisible ? "active" : ""}`}
            onClick={toggleSearch}
            aria-label={isSearchVisible ? h.collapseSearchAria : h.searchChatsAria}
            aria-expanded={isSearchVisible}
            title={h.smartSearchTitle}
          >
            {isSearchVisible ? <X size={17} /> : <Search size={17} />}
          </button>
        </div>
      )}

      {/* Collapsible Smart Search Input */}
      {isSearchVisible && !selectionMode && (
        <div className="mhub-search-wrap" role="search">
          <Search size={17} className="mhub-search-icon" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setQuery("");
                setSearchOpen(false);
              }
            }}
            placeholder={archiveView ? h.searchArchivedPlaceholder : h.searchPlaceholder}
            aria-label={h.searchChatsAria}
          />
          {qNorm && <span className="mhub-search-hits">{displayedList.length}</span>}
        </div>
      )}

      {/* Smooth-Collapsing Archive Row (renders outside gap list so collapsed takes 0px) */}
      {!archiveView && !selectionMode && archivedThreads.length > 0 && (
        <div
          className={`mhub-archive-collapse ${showArchiveRow ? "is-open" : ""}`}
          aria-hidden={!showArchiveRow}
        >
          <div className="mhub-archive-collapse-inner">
            <button
              type="button"
              className="mhub-archive-row"
              tabIndex={showArchiveRow ? 0 : -1}
              onClick={() => {
                setMenuId(null);
                setArchiveView(true);
              }}
            >
              <span className="mhub-archive-icon" aria-hidden="true">
                <Archive size={15} />
              </span>
              <span className="mhub-archive-title">{h.archivedRowTitle}</span>
              <span className="mhub-archive-count tabular-nums">{archivedThreads.length}</span>
            </button>
          </div>
        </div>
      )}

      {/* Chat List */}
      <div className="mhub-list">
        {displayedList.map(({ chat: c, flags, snippet }) => {
          const isSelected = selectedIds.includes(c.id);
          const isMenuOpen = !selectionMode && menuId === c.id;
          return (
            <div
              key={c.id}
              className={`mhub-row ${flags.pinned ? "pinned" : ""} ${isSelected ? "selected" : ""} ${isMenuOpen ? "menu-open" : ""}`}
              onClick={() => handleOpenRow(c)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (
                  selectionMode ||
                  longPressTriggeredRef.current ||
                  Date.now() < suppressContextUntilRef.current
                ) {
                  return;
                }
                setSelectedIds([]);
                if (isMenuOpen) {
                  setMenuId(null);
                } else {
                  openMenuForRow(c.id, e.currentTarget.getBoundingClientRect());
                }
              }}
              onTouchStart={(e) => startLongPress(c.id, e.touches[0].clientX, e.touches[0].clientY)}
              onTouchMove={(e) => moveLongPress(e.touches[0].clientX, e.touches[0].clientY)}
              onTouchEnd={cancelLongPress}
              onTouchCancel={cancelLongPress}
              onMouseDown={(e) => {
                if (e.button === 0) startLongPress(c.id, e.clientX, e.clientY);
              }}
              onMouseMove={(e) => moveLongPress(e.clientX, e.clientY)}
              onMouseUp={cancelLongPress}
              onMouseLeave={cancelLongPress}
            >
              <div
                className={`mhub-avatar ${c.type} ${c.online ? "online" : ""} ${isSelected ? "checked" : ""}`}
                style={!isSelected && c.color ? { background: c.color } : undefined}
              >
                {isSelected ? <Check size={20} strokeWidth={3} /> : c.avatar}
              </div>

              <div className="mhub-info">
                <div className="mhub-name-line">
                  <span className="mhub-name">{c.name}</span>
                  {c.type === "group" && (
                    <Users size={13} className="mhub-type-icon" aria-label={h.groupAria} />
                  )}
                  {flags.pinned && (
                    <Pin size={12} className="mhub-status-pin" aria-label={h.pinnedAria} />
                  )}
                  {flags.muted && (
                    <BellOff size={12} className="mhub-status-mute" aria-label={h.mutedAria} />
                  )}
                </div>
                {(() => {
                  const typingNames = typingByConv[c.id];
                  const typingLabel = typingNames?.length
                    ? buildTypingIndicatorText(typingNames, c.type === "group", locale)
                    : null;
                  if (typingLabel) {
                    return <div className="mhub-preview typing">{typingLabel}</div>;
                  }
                  return (
                    <div className="mhub-preview">
                      {snippet ? interpolate(h.matchPrefix, { snippet }) : c.preview}
                    </div>
                  );
                })()}
              </div>

              <div className="mhub-end">
                <div className="mhub-meta-col">
                  <span className={`mhub-time ${flags.unread ? "unread" : ""}`}>{c.time}</span>
                  {flags.unread && (
                    <span className={`mhub-unread-badge ${flags.muted ? "muted" : ""}`}>
                      {!flags.readCleared && c.badge
                        ? typeof c.badge === "number" && c.badge > 99
                          ? "99+"
                          : c.badge
                        : "•"}
                    </span>
                  )}
                </div>

                {!selectionMode && (
                  <button
                    type="button"
                    className="mhub-more-btn"
                    aria-label={interpolate(h.optionsAria, { name: c.name })}
                    aria-expanded={isMenuOpen}
                    onTouchStart={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      cancelLongPress();
                      setSelectedIds([]);
                      if (isMenuOpen) {
                        setMenuId(null);
                      } else {
                        const rowEl = e.currentTarget.closest(".mhub-row") as HTMLElement | null;
                        openMenuForRow(c.id, (rowEl || e.currentTarget).getBoundingClientRect());
                      }
                    }}
                  >
                    <MoreVertical size={17} />
                  </button>
                )}
              </div>

              {isMenuOpen && (
                <div
                  className={`mhub-menu ${menuOpenUp ? "open-up" : ""}`}
                  role="menu"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => applyBatchFlag([c.id], () => ({ pinned: !flags.pinned }))}
                  >
                    <Pin size={15} />
                    <span>{flags.pinned ? h.menu.unpin : h.menu.pin}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => applyBatchFlag([c.id], () => ({ muted: !flags.muted }))}
                  >
                    {flags.muted ? <Bell size={15} /> : <BellOff size={15} />}
                    <span>{flags.muted ? h.menu.unmute : h.menu.mute}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() =>
                      applyBatchFlag([c.id], () =>
                        flags.unread
                          ? { manualUnread: false, readCleared: true }
                          : { manualUnread: true },
                      )
                    }
                  >
                    {flags.unread ? <CheckCheck size={15} /> : <Mail size={15} />}
                    <span>{flags.unread ? h.menu.markRead : h.menu.markUnread}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() =>
                      applyBatchFlag(
                        [c.id],
                        () => ({ archived: !flags.archived }),
                        interpolate(
                          flags.archived ? h.menu.restoredSingleToast : h.menu.archivedSingleToast,
                          { name: c.name },
                        ),
                      )
                    }
                  >
                    {flags.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
                    <span>{flags.archived ? h.menu.unarchive : h.menu.archive}</span>
                  </button>

                  <div className="mhub-menu-sep" role="separator" />

                  <button
                    type="button"
                    role="menuitem"
                    className="danger"
                    onClick={() =>
                      applyBatchFlag(
                        [c.id],
                        () => ({ deleted: true }),
                        interpolate(h.menu.deletedSingleToast, { name: c.name }),
                      )
                    }
                  >
                    <Trash2 size={15} />
                    <span>{h.menu.deleteChat}</span>
                  </button>

                  {c.type !== "bot" && (
                    <button
                      type="button"
                      role="menuitem"
                      className="danger"
                      onClick={() =>
                        applyBatchFlag(
                          [c.id],
                          () => ({ blocked: true, archived: true }),
                          interpolate(h.menu.blockedSingleToast, { name: c.name }),
                        )
                      }
                    >
                      <Ban size={15} />
                      <span>{h.menu.block}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {displayedList.length === 0 && (
          <div className="mhub-empty">
            <MessagesSectionIcon size={34} className="mhub-empty-icon" />
            <p>
              {qNorm
                ? interpolate(h.empty.searchNoResults, { query })
                : filterTab === "unread"
                  ? h.empty.noUnread
                  : filterTab === "pinned"
                    ? h.empty.noPinned
                    : filterTab === "groups"
                      ? h.empty.noGroups
                      : h.empty.noChats}
            </p>
            {(qNorm || filterTab !== "all") && (
              <button
                type="button"
                className="mhub-empty-btn"
                onClick={() => {
                  setQuery("");
                  setSearchOpen(false);
                  setFilterTab("all");
                }}
              >
                {h.empty.showAllBtn}
              </button>
            )}
          </div>
        )}
      </div>

      {toast && (
        <div className="mhub-toast" role="status">
          <span>{toast.message}</span>
          <button type="button" className="mhub-toast-undo" onClick={handleUndo}>
            {h.undo}
          </button>
        </div>
      )}

      {dropOpen && (
        <Suspense fallback={null}>
          <OtakaDropModal open={dropOpen} onClose={() => setDropOpen(false)} initialMode="send" />
        </Suspense>
      )}
    </div>
  );
}
