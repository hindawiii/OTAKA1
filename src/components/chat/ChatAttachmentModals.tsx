import { useRef, useState } from "react";
import {
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Forward,
  Languages,
  MapPin,
  Pin,
  PinOff,
  Plus,
  Reply,
  Send,
  Smile,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  estimateDataUrlBytes,
  formatFileSize,
  formatMediaFormatBadge,
  type ChatLocationAttachment,
} from "@/lib/chat-media";
import { interpolate, useI18n } from "@/lib/i18n";
import {
  REACTIONS,
  describeMessagePreview,
  type ChatMsg,
  type ReactionEntry,
} from "./chat-conversation-types";

export type PendingImageItem = {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  mime: string;
  name: string;
  caption: string;
};

export type PendingImageDraft = {
  items: PendingImageItem[];
  activeIndex: number;
  viewOnce: boolean;
};

const QUICK_CAPTION_EMOJIS = [
  "❤️",
  "😂",
  "🔥",
  "🤩",
  "👏",
  "😍",
  "🙏",
  "👍",
  "😭",
  "😮",
  "💯",
] as const;

export function ChatPendingImageModal({
  pendingImage,
  onClose,
  onChange,
  onAddMore,
  onSend,
}: {
  pendingImage: PendingImageDraft;
  onClose: () => void;
  onChange: (updater: (cur: PendingImageDraft | null) => PendingImageDraft | null) => void;
  onAddMore: () => void;
  onSend: () => void;
}) {
  const { dict } = useI18n();
  const conv = dict.chat.conversation;
  const [emojiOpen, setEmojiOpen] = useState(false);
  const captionInputRef = useRef<HTMLInputElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeDeltaRef = useRef(0);

  const items = pendingImage.items;
  const safeIndex = Math.max(0, Math.min(pendingImage.activeIndex, items.length - 1));
  const activeItem = items[safeIndex];
  if (!activeItem) return null;

  const totalCount = items.length;
  const bytes = activeItem.sizeBytes || estimateDataUrlBytes(activeItem.dataUrl);
  const formatBadge = formatMediaFormatBadge(activeItem.mime, activeItem.name, activeItem.dataUrl);
  const metaLabel = bytes > 0 ? `${formatFileSize(bytes)} · ${formatBadge}` : formatBadge;

  const selectIndex = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(nextIdx, items.length - 1));
    onChange((cur) => (cur ? { ...cur, activeIndex: bounded } : cur));
  };

  const removeActiveItem = () => {
    onChange((cur) => {
      if (!cur) return null;
      if (cur.items.length <= 1) return null;
      const nextItems = cur.items.filter((_, idx) => idx !== safeIndex);
      const nextActive = Math.min(safeIndex, nextItems.length - 1);
      return { ...cur, items: nextItems, activeIndex: nextActive };
    });
  };

  const appendEmoji = (em: string) => {
    onChange((cur) => {
      if (!cur) return cur;
      const nextItems = cur.items.map((it, idx) =>
        idx === safeIndex ? { ...it, caption: `${it.caption}${em}` } : it,
      );
      return { ...cur, items: nextItems };
    });
    captionInputRef.current?.focus();
  };

  const handleStageTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (totalCount <= 1 || e.touches.length !== 1) return;
    swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    swipeDeltaRef.current = 0;
  };

  const handleStageTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!swipeStartRef.current || e.touches.length !== 1) return;
    swipeDeltaRef.current = e.touches[0].clientX - swipeStartRef.current.x;
  };

  const handleStageTouchEnd = () => {
    if (totalCount > 1 && Math.abs(swipeDeltaRef.current) >= 42) {
      const isRtl = typeof document !== "undefined" && document.documentElement.dir !== "ltr";
      const goNext = isRtl ? swipeDeltaRef.current > 0 : swipeDeltaRef.current < 0;
      const next = goNext
        ? (safeIndex + 1) % totalCount
        : (safeIndex - 1 + totalCount) % totalCount;
      selectIndex(next);
    }
    swipeStartRef.current = null;
    swipeDeltaRef.current = 0;
  };

  return (
    <div className="ogc-confirm-backdrop is-media-preview" onClick={onClose}>
      <div
        className="ogc-media-preview-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={conv.imagePreviewDialogAria}
      >
        <div className="ogc-media-topbar">
          <button
            type="button"
            className="ogc-media-top-btn"
            onClick={onClose}
            aria-label={conv.cancelAriaLabel}
          >
            <X size={18} />
          </button>

          <div className="ogc-media-head-title">
            {totalCount > 1 ? (
              <span className="ogc-media-count-pill" dir="ltr">
                {interpolate(conv.photoCounter, { current: safeIndex + 1, total: totalCount })}
              </span>
            ) : (
              <span className="ogc-media-head-label">{conv.sendPhotoTitle}</span>
            )}
            <span className="ogc-media-meta-badge" dir="ltr">
              {metaLabel}
            </span>
          </div>

          {totalCount > 1 ? (
            <button
              type="button"
              className="ogc-media-top-btn danger"
              onClick={removeActiveItem}
              aria-label={conv.removePhotoAria}
              title={conv.removePhotoAria}
            >
              <Trash2 size={17} />
            </button>
          ) : (
            <span className="ogc-media-top-spacer" aria-hidden="true" />
          )}
        </div>

        <div
          className="ogc-media-preview-box"
          onTouchStart={handleStageTouchStart}
          onTouchMove={handleStageTouchMove}
          onTouchEnd={handleStageTouchEnd}
          onTouchCancel={handleStageTouchEnd}
        >
          <img
            key={activeItem.id}
            src={activeItem.dataUrl}
            alt={activeItem.name}
            className="ogc-media-preview-img"
            draggable={false}
          />
        </div>

        <div className="ogc-media-bottom-dock">
          <div className="ogc-pending-thumbs">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`ogc-pending-thumb ${idx === safeIndex ? "active" : ""}`}
                onClick={() => selectIndex(idx)}
                aria-label={interpolate(conv.photoCounter, { current: idx + 1, total: totalCount })}
              >
                <img src={item.dataUrl} alt={item.name} />
              </button>
            ))}
            {totalCount < 10 && (
              <button
                type="button"
                className="ogc-pending-add-btn"
                onClick={onAddMore}
                aria-label={conv.addMorePhotosAria}
                title={conv.addMorePhotosAria}
              >
                <Plus size={18} />
              </button>
            )}
          </div>

          {emojiOpen && (
            <div className="ogc-media-emoji-strip" role="toolbar" aria-label={conv.emojiAria}>
              {QUICK_CAPTION_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  className="ogc-media-emoji-pick"
                  onClick={() => appendEmoji(em)}
                >
                  {em}
                </button>
              ))}
            </div>
          )}

          <div className="ogc-media-preview-controls">
            <div className="ogc-media-capsule">
              <button
                type="button"
                className={`ogc-media-emoji-btn ${emojiOpen ? "active" : ""}`}
                onClick={() => setEmojiOpen((v) => !v)}
                aria-label={conv.emojiAria}
                aria-pressed={emojiOpen}
              >
                <Smile size={19} />
              </button>

              <input
                ref={captionInputRef}
                type="text"
                className="ogc-media-caption-input ogc-media-capsule-input"
                value={activeItem.caption}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((cur) => {
                    if (!cur) return cur;
                    const nextItems = cur.items.map((it, idx) =>
                      idx === safeIndex ? { ...it, caption: val } : it,
                    );
                    return { ...cur, items: nextItems };
                  });
                }}
                placeholder={conv.captionPlaceholder}
                aria-label={conv.captionPlaceholder}
                dir="auto"
              />

              <button
                type="button"
                className={`ogc-vo-inline-pill ${pendingImage.viewOnce ? "on" : ""}`}
                onClick={() => onChange((cur) => (cur ? { ...cur, viewOnce: !cur.viewOnce } : cur))}
                aria-label={conv.viewOnceTitle}
                aria-pressed={pendingImage.viewOnce}
                title={conv.viewOnceTitle}
              >
                {pendingImage.viewOnce ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>1×</span>
              </button>
            </div>

            <button
              type="button"
              className={`ogc-send ogc-media-send-btn ${totalCount > 1 ? "has-count" : ""}`}
              onClick={onSend}
              aria-label={
                totalCount > 1
                  ? interpolate(conv.sendPhotosWithCount, { count: totalCount })
                  : conv.sendPhotoAria
              }
            >
              <Send size={17} />
              {totalCount > 1 && <span className="ogc-media-send-count">{totalCount}</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChatLocationPickerModal({
  locationLabel,
  onChangeLabel,
  onClose,
  onSelectLocation,
}: {
  locationLabel: string;
  onChangeLabel: (val: string) => void;
  onClose: () => void;
  onSelectLocation: (loc: ChatLocationAttachment) => void;
}) {
  const { dict } = useI18n();
  const conv = dict.chat.conversation;

  return (
    <div className="ogc-confirm-backdrop" onClick={onClose}>
      <div
        className="ogc-forward-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={conv.locationDialogAria}
      >
        <div className="ogc-forward-head">
          <span>{conv.shareLocationTitle}</span>
          <button type="button" onClick={onClose} aria-label={conv.closeAria}>
            <X size={18} />
          </button>
        </div>
        <p className="ogc-loc-hint">{conv.locationHint}</p>
        <input
          type="text"
          className="ogc-media-caption-input ogc-loc-input"
          value={locationLabel}
          onChange={(e) => onChangeLabel(e.target.value)}
          placeholder={conv.locationPlaceholder}
        />
        <div className="ogc-loc-presets">
          <button
            type="button"
            onClick={() =>
              onSelectLocation({
                lat: 24.7136,
                lng: 46.6753,
                label: locationLabel.trim() || conv.sendCustomRiyadh,
              })
            }
          >
            <MapPin size={15} />
            <span>{locationLabel.trim() || conv.sendCustomRiyadh}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onSelectLocation({
                lat: 35.7023,
                lng: 139.7745,
                label: locationLabel.trim() || conv.akihabaraPreset,
              })
            }
          >
            <MapPin size={15} />
            <span>{conv.akihabaraPreset}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ChatMessageActionSheet({
  activeMsg,
  chatName,
  activeMsgReactions,
  activeMsgPinned,
  canForward,
  fmt,
  onClose,
  onToggleReact,
  onMoreEmoji,
  onReply,
  onCopy,
  onToggleStar,
  onForward,
  onEdit,
  onTogglePin,
  onTranslate,
  onDelete,
}: {
  activeMsg: ChatMsg;
  chatName: string;
  activeMsgReactions: Record<string, ReactionEntry>;
  activeMsgPinned: boolean;
  canForward: boolean;
  fmt: (ts: number) => string;
  onClose: () => void;
  onToggleReact: (emoji: string) => void;
  onMoreEmoji: () => void;
  onReply: () => void;
  onCopy: () => void;
  onToggleStar: () => void;
  onForward: () => void;
  onEdit: () => void;
  onTogglePin: () => void;
  onTranslate: () => void;
  onDelete: () => void;
}) {
  const { dict } = useI18n();
  const conv = dict.chat.conversation;

  return (
    <>
      <div className="ogc-sheet-backdrop" onClick={onClose} />
      <div className="ogc-action-sheet" role="dialog" aria-label={conv.messageActionsAria}>
        <div className="ogc-sheet-grab" aria-hidden="true" />
        <div className="ogc-sheet-preview">
          <div className="ogc-sheet-preview-meta">
            <strong>
              {activeMsg.from === "me" ? conv.yourMessage : activeMsg.senderName || chatName}
            </strong>
            <span>{fmt(activeMsg.ts)}</span>
          </div>
          <p>{describeMessagePreview(activeMsg, conv)}</p>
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
                  onClick={() => onToggleReact(em)}
                  aria-label={interpolate(conv.reactAria, { emoji: em })}
                >
                  {em}
                </button>
              );
            })}
            <button
              type="button"
              className="ogc-sheet-react-more"
              onClick={onMoreEmoji}
              aria-label={conv.moreEmojiAria}
            >
              <Plus size={18} />
            </button>
          </div>
        )}

        <div className="ogc-sheet-list">
          {!activeMsg.deleted && (
            <button type="button" onClick={onReply}>
              <Reply size={16} />
              <span>{conv.replyToMsg}</span>
            </button>
          )}

          {activeMsg.text && !activeMsg.deleted && (
            <button type="button" onClick={onCopy}>
              <Copy size={16} />
              <span>{conv.copyText}</span>
            </button>
          )}

          {!activeMsg.deleted && (
            <button type="button" onClick={onToggleStar}>
              <Star
                size={16}
                color={activeMsg.starred ? "var(--otk-gold-ink, #FFE66D)" : "currentColor"}
                fill={activeMsg.starred ? "var(--otk-gold-ink, #FFE66D)" : "none"}
              />
              <span>{activeMsg.starred ? conv.removeStar : conv.addStar}</span>
            </button>
          )}

          {!activeMsg.deleted && canForward && (
            <button type="button" onClick={onForward}>
              <Forward size={16} />
              <span>{conv.forward}</span>
            </button>
          )}

          {activeMsg.from === "me" &&
            activeMsg.text &&
            !activeMsg.audio &&
            !activeMsg.image &&
            !activeMsg.sticker &&
            !activeMsg.deleted && (
              <button type="button" onClick={onEdit}>
                <Edit3 size={16} />
                <span>{conv.editMessage}</span>
              </button>
            )}

          {!activeMsg.deleted && (
            <button type="button" onClick={onTogglePin}>
              {activeMsgPinned ? <PinOff size={16} /> : <Pin size={16} />}
              <span>{activeMsgPinned ? conv.unpinMessage : conv.pinInChat}</span>
            </button>
          )}

          {activeMsg.text && !activeMsg.audio && !activeMsg.deleted && (
            <button type="button" onClick={onTranslate}>
              <Languages size={16} />
              <span>{conv.translateBtn}</span>
            </button>
          )}

          {!activeMsg.deleted && (
            <button type="button" className="danger" onClick={onDelete}>
              <Trash2 size={16} />
              <span>{conv.deleteMessage}</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
