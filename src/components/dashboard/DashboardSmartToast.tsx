import type { RefObject } from "react";
import { Check, Send, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { localizeSmartNotification, type SmartNotification } from "@/lib/smart-notifications";
import { getNotifMeta } from "../profile/notif-meta";

export function DashboardSmartToast({
  activeToast,
  toastExiting,
  toastPaused,
  toastReplyOpen,
  toastReplySent,
  toastReplyText,
  toastReplySending,
  toastDragY,
  toastTouchStartYRef,
  toastReplyInputRef,
  onSetToastPaused,
  onSetToastDragY,
  onSetToastReplyOpen,
  onSetToastReplyText,
  onDismiss,
  onExecuteAction,
  onSubmitQuickReply,
}: {
  activeToast: SmartNotification;
  toastExiting: boolean;
  toastPaused: boolean;
  toastReplyOpen: boolean;
  toastReplySent: boolean;
  toastReplyText: string;
  toastReplySending: boolean;
  toastDragY: number;
  toastTouchStartYRef: RefObject<number | null>;
  toastReplyInputRef: RefObject<HTMLInputElement | null>;
  onSetToastPaused: (paused: boolean) => void;
  onSetToastDragY: (y: number) => void;
  onSetToastReplyOpen: (updater: (v: boolean) => boolean) => void;
  onSetToastReplyText: (text: string) => void;
  onDismiss: () => void;
  onExecuteAction: (notif: SmartNotification) => void;
  onSubmitQuickReply: () => void;
}) {
  const { locale, dict } = useI18n();
  const dash = dict.dashboard;
  const displayToast = localizeSmartNotification(activeToast, locale);
  const { Icon, tone } = getNotifMeta(displayToast.category);
  const canQuickReply = displayToast.action.type === "chat" && !toastReplySent;

  return (
    <div
      className={`ogd-smart-toast ${toastExiting ? "exiting" : ""} ${
        toastPaused || toastReplyOpen || toastReplySent ? "paused" : ""
      }`}
      style={
        toastDragY < 0
          ? {
              transform: `translateY(${toastDragY}px)`,
              opacity: Math.max(0.25, 1 + toastDragY / 72),
            }
          : undefined
      }
      role="status"
      aria-live="polite"
      onMouseEnter={() => onSetToastPaused(true)}
      onMouseLeave={() => {
        if (!toastReplyOpen && !toastReplySent) onSetToastPaused(false);
      }}
      onTouchStart={(e) => {
        toastTouchStartYRef.current = e.touches[0]?.clientY ?? null;
        onSetToastPaused(true);
      }}
      onTouchMove={(e) => {
        if (toastTouchStartYRef.current === null) return;
        const dy =
          (e.touches[0]?.clientY ?? toastTouchStartYRef.current) - toastTouchStartYRef.current;
        if (dy < 0) onSetToastDragY(Math.max(dy, -72));
      }}
      onTouchEnd={() => {
        if (toastDragY < -28) {
          onDismiss();
        } else {
          onSetToastDragY(0);
          if (!toastReplyOpen && !toastReplySent) onSetToastPaused(false);
        }
        toastTouchStartYRef.current = null;
      }}
    >
      <div className="ogd-toast-row">
        <button
          type="button"
          className="ogd-toast-main"
          onClick={() => onExecuteAction(activeToast)}
        >
          <span className={`ogd-toast-ico ${tone}`}>
            <Icon size={15} />
          </span>
          <span className="ogd-toast-copy">
            <span className="ogd-toast-title-line">
              <strong>{displayToast.title}</strong>
              {(displayToast.count ?? 1) > 1 && (
                <span className="ogd-toast-count">×{displayToast.count}</span>
              )}
            </span>
            <span>{displayToast.body}</span>
          </span>
        </button>

        <div className="ogd-toast-actions">
          {canQuickReply && (
            <button
              type="button"
              className="ogd-toast-reply-btn"
              onClick={() => {
                onSetToastReplyOpen((v) => !v);
                onSetToastPaused(true);
                window.setTimeout(() => toastReplyInputRef.current?.focus(), 40);
              }}
            >
              {dash.toast.reply}
            </button>
          )}
          <button
            type="button"
            className="ogd-toast-close"
            onClick={onDismiss}
            aria-label={dash.toast.hideAlert}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {toastReplySent ? (
        <div className="ogd-toast-sent-badge">
          <Check size={14} />
          <span>{dash.toast.replySentSaved}</span>
        </div>
      ) : (
        toastReplyOpen &&
        activeToast.action.type === "chat" && (
          <form
            className="ogd-toast-reply-form"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitQuickReply();
            }}
          >
            <input
              ref={toastReplyInputRef}
              type="text"
              value={toastReplyText}
              onChange={(e) => onSetToastReplyText(e.target.value)}
              onFocus={() => onSetToastPaused(true)}
              placeholder={dash.toast.quickReplyPlaceholder}
              aria-label={dash.toast.quickReplyAria}
            />
            <button
              type="submit"
              className="ogd-toast-reply-send"
              disabled={!toastReplyText.trim() || toastReplySending}
              aria-label={dash.toast.sendReplyAria}
            >
              <Send size={14} />
            </button>
          </form>
        )
      )}

      <span className="ogd-toast-progress" aria-hidden="true" />
    </div>
  );
}
