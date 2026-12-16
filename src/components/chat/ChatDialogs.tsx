import { Forward, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { ChatMsg, ForwardTarget } from "./ChatConversation";

type ChatForwardModalProps = {
  forwardMsg: ChatMsg | null;
  forwardTargets: ForwardTarget[];
  onClose: () => void;
  onForwardTo: (target: ForwardTarget) => void;
};

export function ChatForwardModal({
  forwardMsg,
  forwardTargets,
  onClose,
  onForwardTo,
}: ChatForwardModalProps) {
  const { dict } = useI18n();
  const td = dict.chat.dialogs;
  if (!forwardMsg) return null;

  return (
    <div className="ogc-confirm-backdrop" onClick={onClose}>
      <div className="ogc-forward-modal" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="ogc-forward-head">
          <span>{td.forwardTitle}</span>
          <button type="button" onClick={onClose} aria-label={td.closeAria}>
            <X size={18} />
          </button>
        </div>
        <div className="ogc-forward-list">
          {forwardTargets.map((ft) => (
            <button
              key={ft.id}
              type="button"
              className="ogc-forward-row"
              onClick={() => onForwardTo(ft)}
            >
              <div className="ogc-avatar" style={ft.color ? { background: ft.color } : undefined}>
                {ft.avatar}
              </div>
              <span className="ogc-forward-name">{ft.name}</span>
              <Forward size={15} className="ogc-forward-ico" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

type ChatConfirmClearModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function ChatConfirmClearModal({ open, onClose, onConfirm }: ChatConfirmClearModalProps) {
  const { dict } = useI18n();
  const td = dict.chat.dialogs;
  if (!open) return null;

  return (
    <div className="ogc-confirm-backdrop" onClick={onClose}>
      <div className="ogc-confirm" onClick={(e) => e.stopPropagation()}>
        <div className="ogc-confirm-title">{td.confirmClearTitle}</div>
        <div className="ogc-confirm-body">{td.confirmClearBody}</div>
        <div className="ogc-confirm-actions">
          <button type="button" onClick={onClose}>
            {td.cancel}
          </button>
          <button type="button" className="danger" onClick={onConfirm}>
            {td.clear}
          </button>
        </div>
      </div>
    </div>
  );
}
