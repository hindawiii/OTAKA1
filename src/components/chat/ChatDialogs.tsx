import { Forward, X } from "lucide-react";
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
  if (!forwardMsg) return null;

  return (
    <div className="ogc-confirm-backdrop" onClick={onClose}>
      <div className="ogc-forward-modal" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="ogc-forward-head">
          <span>إعادة توجيه إلى...</span>
          <button type="button" onClick={onClose} aria-label="إغلاق">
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
  if (!open) return null;

  return (
    <div className="ogc-confirm-backdrop" onClick={onClose}>
      <div className="ogc-confirm" onClick={(e) => e.stopPropagation()}>
        <div className="ogc-confirm-title">تأكيد المسح</div>
        <div className="ogc-confirm-body">
          هل تريد فعلاً مسح كامل سجل المحادثة؟ لا يمكن التراجع.
        </div>
        <div className="ogc-confirm-actions">
          <button type="button" onClick={onClose}>
            إلغاء
          </button>
          <button type="button" className="danger" onClick={onConfirm}>
            مسح
          </button>
        </div>
      </div>
    </div>
  );
}
