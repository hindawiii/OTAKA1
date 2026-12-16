import {
  Ban,
  Bell,
  BellOff,
  ChevronLeft,
  Copy,
  FileText,
  Image as ImageIcon,
  Link2,
  Pin,
  PinOff,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  localizeGroupMember,
  localizeGroupRequest,
  type GroupJoinPolicy,
  type GroupJoinRequest,
  type GroupMember,
  type GroupMeta,
} from "@/lib/group-settings";
import { interpolate, useI18n } from "@/lib/i18n";
import type { ChatMeta, ChatMsg } from "./ChatConversation";
import type { VaultTab } from "./MediaGalleryDrawer";

type ChatInfoModalProps = {
  open: boolean;
  chat: ChatMeta;
  statusText: string;
  groupMeta: GroupMeta | null;
  activeMessagesCount: number;
  activePinnedCount: number;
  mediaGalleryItems: ChatMsg[];
  linkTotalCount: number;
  docTotalCount: number;
  starredCount: number;
  isPinned: boolean;
  isGroupAdmin: boolean;
  activePolicy: GroupJoinPolicy;
  activeInviteCode: string;
  pendingRequests: GroupJoinRequest[];
  inviteableFriends: GroupMember[];
  resolvedMembers: GroupMember[];
  invitePickerOpen: boolean;
  onToggleInvitePicker: () => void;
  onClose: () => void;
  onOpenVault: (tab: VaultTab) => void;
  onTogglePin: () => void;
  onToggleMute: () => void;
  onOpenSearch: () => void;
  onRequestClear: () => void;
  onRequestBlock: () => void;
  onCopyGroupInvite: (mode: "link" | "code") => void;
  onRegenerateGroupCode: () => void;
  onToggleGroupPolicy: () => void;
  onApproveRequest: (req: GroupJoinRequest) => void;
  onDeclineRequest: (req: GroupJoinRequest) => void;
  onInviteFriend: (friend: GroupMember) => void;
  getSenderPalette: (name?: string, fallbackBg?: string) => { bg: string; text: string };
  formatRelativeRequestTime: (ts: number) => string;
};

export default function ChatInfoModal({
  open,
  chat,
  statusText,
  groupMeta,
  activeMessagesCount,
  activePinnedCount,
  mediaGalleryItems,
  linkTotalCount,
  docTotalCount,
  starredCount,
  isPinned,
  isGroupAdmin,
  activePolicy,
  activeInviteCode,
  pendingRequests,
  inviteableFriends,
  resolvedMembers,
  invitePickerOpen,
  onToggleInvitePicker,
  onClose,
  onOpenVault,
  onTogglePin,
  onToggleMute,
  onOpenSearch,
  onRequestClear,
  onRequestBlock,
  onCopyGroupInvite,
  onRegenerateGroupCode,
  onToggleGroupPolicy,
  onApproveRequest,
  onDeclineRequest,
  onInviteFriend,
  getSenderPalette,
  formatRelativeRequestTime,
}: ChatInfoModalProps) {
  const { locale, dict } = useI18n();
  const ti = dict.chat.infoModal;
  if (!open) return null;

  return (
    <div className="ogc-confirm-backdrop ogc-info-backdrop" onClick={onClose}>
      <div
        className="ogc-profile-modal ogc-info-hub"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={chat.isGroup ? ti.groupDetails : ti.chatDetails}
      >
        <div className="ogc-modal-topbar">
          <span className="ogc-modal-topbar-label">
            {chat.isGroup ? ti.groupDetails : ti.chatDetails}
          </span>
          <button
            type="button"
            className="ogc-drawer-close"
            onClick={onClose}
            aria-label={ti.closeAria}
          >
            <X size={18} />
          </button>
        </div>

        {/* Hero Identity */}
        <div
          className={`ogc-avatar big ${chat.online ? "online" : ""}`}
          style={chat.color ? { background: chat.color } : undefined}
        >
          {chat.avatar}
        </div>
        <div className="ogc-profile-title">{chat.name}</div>
        <div className="ogc-profile-sub">{statusText}</div>

        {(groupMeta?.description || chat.description) && (
          <p className="ogc-profile-desc">{groupMeta?.description || chat.description}</p>
        )}

        {/* Messenger-Style Circular Quick Actions Row */}
        <div className="ogc-messenger-quick" role="group" aria-label={ti.quickActionsAria}>
          <button type="button" className="ogc-mq-btn" onClick={onOpenSearch}>
            <span className="ogc-mq-circle">
              <Search size={18} />
            </span>
            <span>{ti.search}</span>
          </button>

          <button
            type="button"
            className={`ogc-mq-btn ${chat.muted ? "is-active" : ""}`}
            onClick={onToggleMute}
          >
            <span className="ogc-mq-circle">
              {chat.muted ? <BellOff size={18} /> : <Bell size={18} />}
            </span>
            <span>{chat.muted ? ti.muted : ti.alerts}</span>
          </button>

          <button
            type="button"
            className={`ogc-mq-btn ${isPinned ? "is-active" : ""}`}
            onClick={onTogglePin}
          >
            <span className="ogc-mq-circle">
              {isPinned ? <PinOff size={18} /> : <Pin size={18} />}
            </span>
            <span>{isPinned ? ti.pinned : ti.pin}</span>
          </button>

          <button type="button" className="ogc-mq-btn" onClick={() => onOpenVault("media")}>
            <span className="ogc-mq-circle">
              <ImageIcon size={18} />
            </span>
            <span>{ti.media}</span>
          </button>
        </div>

        {/* Clean Unboxed Stats Strip */}
        <div className="ogc-info-stats tabular-nums">
          <span>
            <strong>{activeMessagesCount}</strong> {ti.messagesUnit}
          </span>
          <span className="ogc-info-dot" aria-hidden="true">
            ·
          </span>
          <span>
            <strong>{chat.isGroup ? resolvedMembers.length : activePinnedCount}</strong>{" "}
            {chat.isGroup ? ti.memberUnit : ti.pinnedUnit}
          </span>
          <span className="ogc-info-dot" aria-hidden="true">
            ·
          </span>
          <span>
            <strong>{starredCount}</strong> {ti.starredUnit}
          </span>
        </div>

        {/* Recent Shared Media Strip */}
        {mediaGalleryItems.length > 0 && (
          <div className="ogc-recent-media-strip">
            {mediaGalleryItems.slice(-6).map((m) => (
              <button
                key={m.id}
                type="button"
                className="ogc-recent-media-thumb"
                onClick={() => onOpenVault("media")}
                aria-label={ti.viewInVaultAria}
              >
                <img src={m.image?.dataUrl} alt={m.text || dict.chat.vault.photoFallback} />
              </button>
            ))}
          </div>
        )}

        {/* Section 1: Content & Archive Grouped List */}
        <div className="ogc-info-section">
          <div className="ogc-info-section-label">{ti.contentArchiveLabel}</div>
          <div className="ogc-info-group">
            <button type="button" className="ogc-info-row" onClick={() => onOpenVault("media")}>
              <span className="ogc-info-row-ico purple">
                <ImageIcon size={16} />
              </span>
              <span className="ogc-info-row-title">{ti.mediaAndPhotos}</span>
              <span className="ogc-info-row-meta tabular-nums">{mediaGalleryItems.length}</span>
              <ChevronLeft size={16} className="ogc-info-row-chev ogd-rtl-flip" />
            </button>

            <button type="button" className="ogc-info-row" onClick={() => onOpenVault("links")}>
              <span className="ogc-info-row-ico teal">
                <Link2 size={16} />
              </span>
              <span className="ogc-info-row-title">{ti.sharedLinks}</span>
              <span className="ogc-info-row-meta tabular-nums">{linkTotalCount}</span>
              <ChevronLeft size={16} className="ogc-info-row-chev ogd-rtl-flip" />
            </button>

            <button type="button" className="ogc-info-row" onClick={() => onOpenVault("docs")}>
              <span className="ogc-info-row-ico blue">
                <FileText size={16} />
              </span>
              <span className="ogc-info-row-title">{ti.filesAudioLocs}</span>
              <span className="ogc-info-row-meta tabular-nums">{docTotalCount}</span>
              <ChevronLeft size={16} className="ogc-info-row-chev ogd-rtl-flip" />
            </button>

            <button type="button" className="ogc-info-row" onClick={() => onOpenVault("starred")}>
              <span className="ogc-info-row-ico amber">
                <Star size={16} />
              </span>
              <span className="ogc-info-row-title">{ti.starredMessages}</span>
              <span className="ogc-info-row-meta tabular-nums">{starredCount}</span>
              <ChevronLeft size={16} className="ogc-info-row-chev ogd-rtl-flip" />
            </button>

            <button type="button" className="ogc-info-row" onClick={() => onOpenVault("pinned")}>
              <span className="ogc-info-row-ico gold">
                <Pin size={16} />
              </span>
              <span className="ogc-info-row-title">{ti.pinnedMessages}</span>
              <span className="ogc-info-row-meta tabular-nums">{activePinnedCount}</span>
              <ChevronLeft size={16} className="ogc-info-row-chev ogd-rtl-flip" />
            </button>
          </div>
        </div>

        {/* Section 2: Group Administration (Groups only) */}
        {chat.isGroup && (
          <div className="ogc-info-section">
            <div className="ogc-info-section-label">{ti.groupAdminLabel}</div>
            <div className="ogc-group-manage">
              <div className="ogc-manage-card">
                <div className="ogc-manage-head">
                  <span>{ti.inviteAndJoin}</span>
                  <span className={`ogc-policy-pill ${activePolicy}`}>
                    <ShieldCheck size={12} />
                    {activePolicy === "approval" ? ti.approvalBadge : ti.directBadge}
                  </span>
                </div>

                {activeInviteCode && (
                  <div className="ogc-invite-box">
                    <code dir="ltr">{activeInviteCode}</code>
                    <div className="ogc-invite-btns">
                      <button type="button" onClick={() => onCopyGroupInvite("link")}>
                        <Link2 size={14} />
                        <span>{ti.copyLink}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onCopyGroupInvite("code")}
                        aria-label={ti.copyCodeAria}
                      >
                        <Copy size={14} />
                      </button>
                      {isGroupAdmin && (
                        <button
                          type="button"
                          onClick={onRegenerateGroupCode}
                          aria-label={ti.regenerateAria}
                          title={ti.regenerateAria}
                        >
                          <RefreshCw size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {isGroupAdmin && (
                  <label className="ogc-policy-toggle">
                    <span>{ti.approvalToggleLabel}</span>
                    <input
                      type="checkbox"
                      checked={activePolicy === "approval"}
                      onChange={onToggleGroupPolicy}
                    />
                    <span className={`ogc-switch ${activePolicy === "approval" ? "on" : ""}`} />
                  </label>
                )}
              </div>

              {isGroupAdmin && pendingRequests.length > 0 && (
                <div className="ogc-manage-card ogc-requests-card">
                  <div className="ogc-manage-head">
                    <span>
                      {interpolate(ti.joinRequestsTitle, { count: pendingRequests.length })}
                    </span>
                  </div>
                  <div className="ogc-requests-list">
                    {pendingRequests.map((req) => {
                      const lReq = localizeGroupRequest(req, locale);
                      return (
                        <div key={req.id} className="ogc-request-row">
                          <div
                            className="ogc-member-avatar"
                            style={{ background: getSenderPalette(req.name).bg }}
                          >
                            {lReq.avatar}
                          </div>
                          <div className="ogc-request-info">
                            <div className="ogc-member-name">
                              {lReq.name}
                              <small>{formatRelativeRequestTime(req.requestedAt)}</small>
                            </div>
                            {lReq.note && <div className="ogc-request-note">{lReq.note}</div>}
                          </div>
                          <div className="ogc-request-actions">
                            <button
                              type="button"
                              className="approve"
                              onClick={() => onApproveRequest(req)}
                              aria-label={interpolate(ti.acceptAria, { name: lReq.name })}
                            >
                              {ti.accept}
                            </button>
                            <button
                              type="button"
                              className="decline"
                              onClick={() => onDeclineRequest(req)}
                              aria-label={interpolate(ti.declineAria, { name: lReq.name })}
                            >
                              {ti.decline}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="ogc-manage-card">
                <div className="ogc-manage-head">
                  <span>{interpolate(ti.membersTitle, { count: resolvedMembers.length })}</span>
                  {isGroupAdmin && inviteableFriends.length > 0 && (
                    <button
                      type="button"
                      className="ogc-add-friend-btn"
                      onClick={onToggleInvitePicker}
                    >
                      <UserPlus size={13} />
                      <span>{invitePickerOpen ? ti.closePicker : ti.addFriend}</span>
                    </button>
                  )}
                </div>

                {invitePickerOpen && inviteableFriends.length > 0 && (
                  <div className="ogc-friend-chips">
                    {inviteableFriends.map((f) => {
                      const lf = localizeGroupMember(f, locale);
                      return (
                        <button
                          key={f.name}
                          type="button"
                          className="ogc-friend-chip"
                          onClick={() => onInviteFriend(f)}
                        >
                          <span
                            className="ogc-chip-av"
                            style={f.color ? { background: f.color } : undefined}
                          >
                            {lf.avatar}
                          </span>
                          <span>+ {lf.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="ogc-members">
                  {resolvedMembers.map((m, i) => {
                    const lm = localizeGroupMember(m, locale);
                    return (
                      <div key={i} className="ogc-member">
                        <div
                          className="ogc-member-avatar"
                          style={{ background: m.color || getSenderPalette(m.name).bg }}
                        >
                          {lm.avatar}
                        </div>
                        <div className="ogc-member-meta">
                          <div className="ogc-member-name">{lm.name}</div>
                          {lm.role && <div className="ogc-member-role">{lm.role}</div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 3: Privacy & Conversation Actions */}
        <div className="ogc-info-section">
          <div className="ogc-info-section-label">{ti.privacyActionsLabel}</div>
          <div className="ogc-info-group">
            <button type="button" className="ogc-info-row warn" onClick={onRequestClear}>
              <span className="ogc-info-row-ico warn">
                <Trash2 size={16} />
              </span>
              <span className="ogc-info-row-title">{ti.clearHistory}</span>
              <ChevronLeft size={16} className="ogc-info-row-chev ogd-rtl-flip" />
            </button>

            <button type="button" className="ogc-info-row danger" onClick={onRequestBlock}>
              <span className="ogc-info-row-ico danger">
                <Ban size={16} />
              </span>
              <span className="ogc-info-row-title">
                {chat.isGroup ? ti.leaveAndBlockGroup : ti.blockUser}
              </span>
              <ChevronLeft size={16} className="ogc-info-row-chev ogd-rtl-flip" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
