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
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { ChatLocationAttachment } from "@/lib/chat-media";
import { interpolate, useI18n } from "@/lib/i18n";
import {
  REACTIONS,
  describeMessagePreview,
  type ChatMsg,
  type ReactionEntry,
} from "./chat-conversation-types";

export type PendingImageDraft = {
  dataUrl: string;
  width: number;
  height: number;
  name: string;
  caption: string;
  viewOnce: boolean;
};

export function ChatPendingImageModal({
  pendingImage,
  onClose,
  onChange,
  onSend,
}: {
  pendingImage: PendingImageDraft;
  onClose: () => void;
  onChange: (updater: (cur: PendingImageDraft | null) => PendingImageDraft | null) => void;
  onSend: () => void;
}) {
  const { dict } = useI18n();
  const conv = dict.chat.conversation;

  return (
    <div className="ogc-confirm-backdrop" onClick={onClose}>
      <div
        className="ogc-forward-modal ogc-media-preview-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={conv.imagePreviewDialogAria}
      >
        <div className="ogc-forward-head">
          <span>{conv.sendPhotoTitle}</span>
          <button type="button" onClick={onClose} aria-label={conv.cancelAriaLabel}>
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
            onChange={(e) => onChange((cur) => (cur ? { ...cur, caption: e.target.value } : cur))}
            placeholder={conv.captionPlaceholder}
          />
          <button
            type="button"
            className={`ogc-vo-chip ${pendingImage.viewOnce ? "on" : ""}`}
            onClick={() => onChange((cur) => (cur ? { ...cur, viewOnce: !cur.viewOnce } : cur))}
            title={conv.viewOnceTitle}
          >
            {pendingImage.viewOnce ? <Eye size={16} /> : <EyeOff size={16} />}
            <span>1×</span>
          </button>
          <button
            type="button"
            className="ogc-send"
            onClick={onSend}
            aria-label={conv.sendPhotoAria}
          >
            <Send size={17} />
          </button>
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
          className="ogc-media-caption-input"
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

export function ChatImageLightboxModal({
  lightboxImage,
  onClose,
}: {
  lightboxImage: { src: string; caption?: string };
  onClose: () => void;
}) {
  const { dict } = useI18n();
  const conv = dict.chat.conversation;

  return (
    <div className="ogc-confirm-backdrop" onClick={onClose}>
      <div
        className="ogc-lightbox-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={conv.lightboxAria}
      >
        <div className="ogc-lightbox-top">
          <span>{lightboxImage.caption || conv.sharedPhotoAlt}</span>
          <button
            type="button"
            className="ogc-lightbox-x"
            onClick={onClose}
            aria-label={conv.closeAria}
          >
            <X size={18} />
          </button>
        </div>
        <img src={lightboxImage.src} alt={lightboxImage.caption || conv.photoAlt} />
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
