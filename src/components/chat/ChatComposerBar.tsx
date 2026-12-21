import type { RefObject } from "react";
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  MapPin,
  Mic,
  Pause,
  Play,
  Plus,
  Radio,
  Reply,
  Send,
  Smile,
  Square,
  Sticker,
  Trash2,
  X,
} from "lucide-react";
import type { ChatSticker } from "@/lib/chat-stickers";
import { formatDurationClock } from "@/lib/chat-utils";
import { interpolate, useI18n } from "@/lib/i18n";
import EmojiPickerPanel from "./EmojiPickerPanel";
import LinkPreviewCard from "./LinkPreviewCard";
import {
  describeMessagePreview,
  type ActiveTray,
  type ChatMsg,
  type RecState,
} from "./chat-conversation-types";

export function ChatComposerBar({
  chatName,
  text,
  editingMsg,
  replyTo,
  viewOnceNext,
  draftUrl,
  locatingGps,
  micError,
  recState,
  recSec,
  recLevels,
  recPreviewDuration,
  recPreviewWaveform,
  recPreviewPlaying,
  activeTray,
  inputRef,
  onClearMicError,
  onStartRecording,
  onCancelReplyOrEdit,
  onPickImageClick,
  onPickStickerClick,
  onPickFileClick,
  onShareLocation,
  onToggleViewOnce,
  onOpenDropClick,
  onSetActiveTray,
  onInputChange,
  onEmitTypingFalse,
  onSendOrSaveEdit,
  onCancelViewOnce,
  onCancelRecording,
  onPauseOrResumeRecording,
  onFinishToPreview,
  onSendDirectFromRecorder,
  onToggleRecPreviewPlayback,
  onSendPreviewedAudio,
  onEmojiPicked,
  onSelectSticker,
}: {
  chatName: string;
  text: string;
  editingMsg: ChatMsg | null;
  replyTo: ChatMsg | null;
  viewOnceNext: boolean;
  draftUrl: string | undefined;
  locatingGps: boolean;
  micError: string | null;
  recState: RecState;
  recSec: number;
  recLevels: number[];
  recPreviewDuration: number;
  recPreviewWaveform: number[];
  recPreviewPlaying: boolean;
  activeTray: ActiveTray;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onClearMicError: () => void;
  onStartRecording: () => void;
  onCancelReplyOrEdit: () => void;
  onPickImageClick: () => void;
  onPickStickerClick: () => void;
  onPickFileClick: () => void;
  onShareLocation: () => void;
  onToggleViewOnce: () => void;
  onOpenDropClick?: () => void;
  onSetActiveTray: (updater: (cur: ActiveTray) => ActiveTray) => void;
  onInputChange: (val: string) => void;
  onEmitTypingFalse: () => void;
  onSendOrSaveEdit: () => void;
  onCancelViewOnce: () => void;
  onCancelRecording: () => void;
  onPauseOrResumeRecording: () => void;
  onFinishToPreview: () => void;
  onSendDirectFromRecorder: () => void;
  onToggleRecPreviewPlayback: () => void;
  onSendPreviewedAudio: () => void;
  onEmojiPicked: (emoji: string) => void;
  onSelectSticker: (sticker: ChatSticker) => void;
}) {
  const { dict } = useI18n();
  const conv = dict.chat.conversation;

  return (
    <>
      {micError ? (
        <div className="ogc-reply-bar ogc-error-bar" role="status">
          <span>{micError}</span>
          <button type="button" className="ogc-retry-mic-btn" onClick={onStartRecording}>
            {conv.retryMic}
          </button>
          <button type="button" onClick={onClearMicError} aria-label={conv.closeAria}>
            <X size={15} />
          </button>
        </div>
      ) : locatingGps ? (
        <div className="ogc-reply-bar" role="status">
          <MapPin size={15} />
          <span>{conv.locatingGps}</span>
        </div>
      ) : (replyTo || editingMsg) && recState === "idle" ? (
        <div className="ogc-reply-bar">
          {editingMsg ? <Edit3 size={15} /> : <Reply size={15} />}
          <div className="ogc-reply-text">
            <strong>
              {editingMsg
                ? conv.editMessageTitle
                : interpolate(conv.replyToTitle, {
                    name:
                      replyTo!.from === "me" ? conv.yourselfLabel : replyTo!.senderName || chatName,
                  })}
            </strong>
            <span>{describeMessagePreview(editingMsg || replyTo, conv)}</span>
          </div>
          <button type="button" onClick={onCancelReplyOrEdit} aria-label={conv.cancelAria}>
            <X size={16} />
          </button>
        </div>
      ) : draftUrl && recState === "idle" ? (
        <div className="ogc-draft-link-preview" aria-label={conv.draftLinkPreviewAria}>
          <LinkPreviewCard url={draftUrl} />
        </div>
      ) : null}

      {activeTray.kind === "attach" && recState === "idle" && (
        <div className="ogc-attach-tray" role="region" aria-label={conv.attachTrayAria}>
          <button type="button" className="ogc-attach-tile img" onClick={onPickImageClick}>
            <span className="ogc-attach-ico">
              <ImageIcon size={17} />
            </span>
            <span>{conv.attachPhoto}</span>
          </button>
          <button type="button" className="ogc-attach-tile stk" onClick={onPickStickerClick}>
            <span className="ogc-attach-ico">
              <Sticker size={17} />
            </span>
            <span>{conv.attachSticker}</span>
          </button>
          <button type="button" className="ogc-attach-tile doc" onClick={onPickFileClick}>
            <span className="ogc-attach-ico">
              <FileText size={17} />
            </span>
            <span>{conv.attachDoc}</span>
          </button>
          <button type="button" className="ogc-attach-tile loc" onClick={onShareLocation}>
            <span className="ogc-attach-ico">
              <MapPin size={17} />
            </span>
            <span>{conv.attachLocation}</span>
          </button>
          <button
            type="button"
            className={`ogc-attach-tile vo ${viewOnceNext ? "is-on" : ""}`}
            onClick={onToggleViewOnce}
          >
            <span className="ogc-attach-ico">
              {viewOnceNext ? <Eye size={17} /> : <EyeOff size={17} />}
            </span>
            <span>{viewOnceNext ? conv.cancelViewOnce : conv.enableViewOnce}</span>
          </button>
          {onOpenDropClick && (
            <button type="button" className="ogc-attach-tile doc" onClick={onOpenDropClick}>
              <span className="ogc-attach-ico">
                <Radio size={17} />
              </span>
              <span>{dict.dashboard.drop.shortLabel}</span>
            </button>
          )}
        </div>
      )}

      <div
        className={`ogc-composer ${
          activeTray.kind === "emoji" && recState === "idle" ? "tray-open" : ""
        }`}
      >
        {recState === "recording" || recState === "paused" ? (
          <div className="ogc-recording" role="region" aria-label={conv.voiceRecAria}>
            <div className="ogc-rec-track">
              <div className="ogc-rec-time">
                <span
                  className={`ogc-rec-dot ${recState === "paused" ? "paused" : "live"}`}
                  aria-hidden="true"
                />
                <span className="ogc-rec-clock" dir="ltr">
                  {formatDurationClock(recSec)} / 1:00
                </span>
              </div>
              <div className="ogc-rec-wave" aria-hidden="true">
                {(recLevels.length > 0
                  ? recLevels.slice(-24)
                  : Array.from({ length: 16 }, () => 0.16)
                ).map((l, i) => (
                  <span key={i} style={{ height: `${Math.max(4, Math.round(l * 24))}px` }} />
                ))}
              </div>
            </div>

            <div className="ogc-rec-controls">
              <button
                type="button"
                className="ogc-rec-cancel"
                onClick={onCancelRecording}
                aria-label={conv.deleteRecAria}
              >
                <Trash2 size={17} />
              </button>

              <div className="ogc-rec-mid-actions">
                <button
                  type="button"
                  className="ogc-rec-pause"
                  onClick={onPauseOrResumeRecording}
                  aria-label={recState === "paused" ? conv.resumeRecAria : conv.pauseRecAria}
                >
                  {recState === "paused" ? <Play size={17} /> : <Pause size={17} />}
                </button>
                <button
                  type="button"
                  className="ogc-rec-preview-btn"
                  onClick={onFinishToPreview}
                  aria-label={conv.previewRecAria}
                  title={conv.previewRecTitle}
                >
                  <Square size={15} />
                </button>
              </div>

              <button
                type="button"
                className="ogc-rec-stop"
                onClick={onSendDirectFromRecorder}
                aria-label={conv.sendNowAria}
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        ) : recState === "preview" ? (
          <div className="ogc-recording preview" role="region" aria-label={conv.previewRecAria}>
            <div className="ogc-rec-track">
              <div className="ogc-rec-time ready">
                <span className="ogc-rec-clock" dir="ltr">
                  {formatDurationClock(recPreviewDuration)}
                </span>
              </div>
              <div className="ogc-rec-wave" aria-hidden="true">
                {recPreviewWaveform.slice(0, 28).map((l, i) => (
                  <span key={i} style={{ height: `${Math.max(4, Math.round(l * 24))}px` }} />
                ))}
              </div>
            </div>

            <div className="ogc-rec-controls">
              <button
                type="button"
                className="ogc-rec-cancel"
                onClick={onCancelRecording}
                aria-label={conv.deleteRecAria}
              >
                <Trash2 size={17} />
              </button>

              <div className="ogc-rec-mid-actions">
                <button
                  type="button"
                  className="ogc-rec-pause"
                  onClick={onToggleRecPreviewPlayback}
                  aria-label={recPreviewPlaying ? conv.stopListenAria : conv.listenRecAria}
                >
                  {recPreviewPlaying ? <Pause size={17} /> : <Play size={17} />}
                </button>
              </div>

              <button
                type="button"
                className="ogc-rec-stop"
                onClick={onSendPreviewedAudio}
                aria-label={conv.sendVoiceAria}
              >
                <Send size={16} />
              </button>
            </div>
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
                  onSetActiveTray((cur) =>
                    cur.kind === "emoji" && cur.target === "composer"
                      ? { kind: "none" }
                      : { kind: "emoji", target: "composer" },
                  )
                }
                aria-label={conv.emojiAria}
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
                  if (activeTray.kind !== "none") onSetActiveTray(() => ({ kind: "none" }));
                }}
                onBlur={onEmitTypingFalse}
                onChange={(e) => onInputChange(e.target.value)}
                onKeyDown={(e) => {
                  const isMobileTouch =
                    typeof window !== "undefined" &&
                    (window.matchMedia?.("(pointer: coarse)")?.matches || window.innerWidth < 768);
                  if (e.key === "Enter" && !e.shiftKey && !isMobileTouch) {
                    e.preventDefault();
                    onSendOrSaveEdit();
                  }
                }}
                placeholder={
                  editingMsg
                    ? conv.editPlaceholder
                    : viewOnceNext
                      ? conv.viewOncePlaceholder
                      : conv.messagePlaceholder
                }
              />

              {viewOnceNext && (
                <button
                  type="button"
                  className="ogc-vo-active-pill"
                  onClick={onCancelViewOnce}
                  aria-label={conv.cancelViewOnceAria}
                  title={conv.cancelViewOnceTitle}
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
                  onSetActiveTray((cur) =>
                    cur.kind === "attach" ? { kind: "none" } : { kind: "attach" },
                  )
                }
                aria-label={conv.attachAria}
              >
                <Plus size={20} />
              </button>
            </div>

            {text.trim() || editingMsg ? (
              <button
                type="button"
                className="ogc-send"
                onClick={onSendOrSaveEdit}
                aria-label={conv.sendAria}
              >
                {editingMsg ? <Check size={17} /> : <Send size={16} />}
              </button>
            ) : (
              <button
                type="button"
                className="ogc-mic"
                onClick={onStartRecording}
                aria-label={conv.voiceRecAria}
                title={conv.voiceRecTitle}
              >
                <Mic size={17} />
              </button>
            )}
          </>
        )}
      </div>

      {activeTray.kind === "emoji" && recState === "idle" && (
        <EmojiPickerPanel
          title={activeTray.target === "composer" ? conv.emojiLibraryTitle : conv.reactPickerTitle}
          allowStickers={activeTray.target === "composer"}
          onSelect={onEmojiPicked}
          onSelectSticker={onSelectSticker}
          onOpenStickerMaker={onPickStickerClick}
          onClose={() => onSetActiveTray(() => ({ kind: "none" }))}
        />
      )}
    </>
  );
}
