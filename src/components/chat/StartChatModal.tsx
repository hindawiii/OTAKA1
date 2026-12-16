import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  Copy,
  KeyRound,
  Lock,
  LogIn,
  MessageSquarePlus,
  Search,
  ShieldCheck,
  Unlock,
  Users,
  X,
} from "lucide-react";
import { createGroupChat, listOtherProfiles, startPrivateChat } from "@/hooks/useChatData";
import { useScrollLock } from "@/hooks/useScrollLock";
import { canUsePrivateChat } from "@/lib/access-mode";
import {
  generateInviteCode,
  GROUP_EMBLEM_PRESETS,
  GROUP_THEME_PRESETS,
  loadGroupMeta,
  saveGroupMeta,
  type GroupJoinPolicy,
} from "@/lib/group-settings";
import { interpolate, useI18n } from "@/lib/i18n";
import type { ChatMeta } from "./ChatConversation";
import { INITIAL_CHATS, localizeChatThread, type ChatThreadItem } from "./chat-seeds";

type ProfileRow = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  is_online: boolean;
};

type StartChatModalProps = {
  myId: string | null;
  onClose: () => void;
  onStarted: (chat: ChatMeta & { conversationId?: string }) => void;
  onOpenExisting: (chat: ChatThreadItem) => void;
};

export default function StartChatModal({
  myId,
  onClose,
  onStarted,
  onOpenExisting,
}: StartChatModalProps) {
  useScrollLock(true);
  const { locale, dict } = useI18n();
  const sm = dict.chat.startModal;

  const hasAccount = canUsePrivateChat(myId);
  const [mode, setMode] = useState<"dm" | "group" | "invite">("dm");
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(hasAccount);
  const [q, setQ] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);

  // Rich Group Settings
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [groupEmblem, setGroupEmblem] = useState<string>(GROUP_EMBLEM_PRESETS[0]);
  const [groupColor, setGroupColor] = useState<string>(GROUP_THEME_PRESETS[0].gradient);
  const [joinPolicy, setJoinPolicy] = useState<GroupJoinPolicy>("direct");
  const [inviteCode, setInviteCode] = useState<string>(() => generateInviteCode("OTK"));
  const [copiedCode, setCopiedCode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Join by Invite Code
  const [codeInput, setCodeInput] = useState("");
  const [inviteStatus, setInviteStatus] = useState<string | null>(null);

  const [busy, setBusy] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!myId) return;
    let alive = true;
    setLoading(true);
    listOtherProfiles(myId)
      .then((rows) => {
        if (alive) setProfiles(rows);
      })
      .catch(() => {
        if (alive) setErrorMsg(sm.loadMembersError);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [myId, sm.loadMembersError]);

  const filteredProfiles = useMemo(
    () =>
      profiles.filter((p) => {
        if (onlineOnly && !p.is_online) return false;
        const term = q.trim().toLowerCase();
        return !term || p.display_name.toLowerCase().includes(term);
      }),
    [profiles, onlineOnly, q],
  );

  const publicChannels = useMemo(
    () =>
      INITIAL_CHATS.filter((c) => c.type !== "private")
        .map((c) => localizeChatThread(c, locale))
        .filter((c) => {
          const term = q.trim().toLowerCase();
          return (
            !term || c.name.toLowerCase().includes(term) || c.preview.toLowerCase().includes(term)
          );
        }),
    [locale, q],
  );

  const handleStartDm = async (p: ProfileRow) => {
    if (!myId) return;
    setBusy(p.id);
    setErrorMsg(null);
    try {
      const cid = await startPrivateChat(myId, p.id);
      onStarted({
        id: cid,
        name: p.display_name,
        avatar: p.avatar_url || p.display_name[0]?.toUpperCase() || sm.fallbackInitial,
        isGroup: false,
        conversationId: cid,
      });
    } catch {
      setErrorMsg(sm.startDmError);
    } finally {
      setBusy(null);
    }
  };

  const handleCreateGroup = async () => {
    if (!myId || (!groupName.trim() && selectedIds.length === 0)) return;
    setBusy("group");
    setErrorMsg(null);
    try {
      const created = await createGroupChat(
        myId,
        {
          name: groupName,
          description: groupDesc,
          avatar: groupEmblem,
          color: groupColor,
          joinPolicy,
          inviteCode,
          memberIds: selectedIds,
        },
        locale,
      );
      onStarted({
        id: created.id,
        name: created.name,
        avatar: created.avatar,
        color: created.color,
        isGroup: true,
        conversationId: created.id,
        description: created.description,
        joinPolicy: created.joinPolicy,
        inviteCode: created.inviteCode,
        isAdmin: true,
      });
    } catch {
      setErrorMsg(sm.createGroupError);
    } finally {
      setBusy(null);
    }
  };

  const handleCopyInviteCode = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      /* ignore clipboard refusal */
    }
  };

  const handleJoinByCode = () => {
    const clean = codeInput.trim().toUpperCase();
    setInviteStatus(null);
    setErrorMsg(null);
    if (!clean) {
      setErrorMsg(sm.enterCodeError);
      return;
    }

    const rawMatched = INITIAL_CHATS.find(
      (c) => c.type === "group" && c.inviteCode?.toUpperCase() === clean,
    );
    const matchedSeed = rawMatched ? localizeChatThread(rawMatched, locale) : undefined;
    if (!matchedSeed) {
      setErrorMsg(sm.invalidCodeError);
      return;
    }

    const storedMeta = loadGroupMeta(matchedSeed.id);
    const effectivePolicy = storedMeta?.joinPolicy ?? matchedSeed.joinPolicy ?? "direct";

    if (effectivePolicy === "approval") {
      const existingReqs = storedMeta?.pendingRequests ?? [];
      const myReqId = myId || "guest-review";
      if (!existingReqs.some((r) => r.id === myReqId)) {
        saveGroupMeta(matchedSeed.id, {
          description: storedMeta?.description ?? matchedSeed.description,
          joinPolicy: "approval",
          inviteCode: matchedSeed.inviteCode || clean,
          color: storedMeta?.color ?? matchedSeed.color,
          emblem: storedMeta?.emblem ?? matchedSeed.avatar,
          pendingRequests: [
            ...existingReqs,
            {
              id: myReqId,
              name: myId ? sm.memberDisplayName : sm.guestReviewerName,
              avatar: sm.fallbackInitial,
              requestedAt: Date.now(),
              note: sm.joinViaCodeNote,
            },
          ],
        });
      }
      setInviteStatus(interpolate(sm.joinRequestSent, { name: matchedSeed.name }));
      return;
    }

    onOpenExisting(matchedSeed);
    onClose();
  };

  const toggleMember = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <>
      <div className="mhub-modal-backdrop" onClick={onClose} />
      <div className="mhub-modal" role="dialog" aria-label={sm.dialogAria}>
        <div className="mhub-modal-head">
          <div className="mhub-modal-title">
            <MessageSquarePlus size={18} />
            <span>{sm.title}</span>
          </div>
          <button
            type="button"
            className="mhub-modal-close"
            onClick={onClose}
            aria-label={sm.closeAria}
          >
            <X size={16} />
          </button>
        </div>

        <div className="mhub-modal-modes three" role="tablist">
          <button
            type="button"
            className={`mhub-mode-btn ${mode === "dm" ? "active" : ""}`}
            onClick={() => {
              setMode("dm");
              setErrorMsg(null);
            }}
          >
            {hasAccount ? sm.modes.dm : sm.modes.channels}
          </button>
          <button
            type="button"
            className={`mhub-mode-btn ${mode === "group" ? "active" : ""}`}
            onClick={() => {
              setMode("group");
              setErrorMsg(null);
            }}
          >
            <Users size={14} />
            <span>{sm.modes.group}</span>
          </button>
          <button
            type="button"
            className={`mhub-mode-btn ${mode === "invite" ? "active" : ""}`}
            onClick={() => {
              setMode("invite");
              setErrorMsg(null);
            }}
          >
            <KeyRound size={14} />
            <span>{sm.modes.invite}</span>
          </button>
        </div>

        {mode === "invite" ? (
          <div className="mhub-invite-panel">
            <p className="mhub-invite-hint">
              {sm.inviteHintBefore}
              <code>OTK-NRTO-2026</code>
              {sm.inviteHintOr}
              <code>OTK-AOT-2026</code>).
            </p>
            <div className="mhub-invite-input-row">
              <input
                type="text"
                className="mhub-modal-group-input"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder={sm.invitePlaceholder}
                dir="ltr"
              />
              <button type="button" className="mhub-invite-join-btn" onClick={handleJoinByCode}>
                {sm.joinBtn}
              </button>
            </div>
            {errorMsg && (
              <div className="mhub-modal-error" role="status">
                {errorMsg}
              </div>
            )}
            {inviteStatus && (
              <div className="mhub-invite-success" role="status">
                <ShieldCheck size={16} />
                <span>{inviteStatus}</span>
              </div>
            )}
          </div>
        ) : mode === "group" && !hasAccount ? (
          <div className="mhub-modal-notice">
            <p>{sm.groupRequiresAuth}</p>
            <Link to="/auth" className="mhub-modal-signin" onClick={onClose}>
              <LogIn size={15} />
              <span>{sm.signInToCreateGroup}</span>
            </Link>
          </div>
        ) : (
          <>
            {hasAccount && mode === "group" && (
              <div className="mhub-group-setup">
                <div className="mhub-group-identity">
                  <div className="mhub-group-preview-avatar" style={{ background: groupColor }}>
                    {groupEmblem}
                  </div>
                  <div className="mhub-group-pickers">
                    <div className="mhub-emblem-row" aria-label={sm.chooseEmblemAria}>
                      {GROUP_EMBLEM_PRESETS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          className={`mhub-emblem-btn ${groupEmblem === em ? "active" : ""}`}
                          onClick={() => setGroupEmblem(em)}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                    <div className="mhub-color-row" aria-label={sm.chooseColorAria}>
                      {GROUP_THEME_PRESETS.map((th) => (
                        <button
                          key={th.id}
                          type="button"
                          className={`mhub-color-dot ${groupColor === th.gradient ? "active" : ""}`}
                          style={{ background: th.gradient }}
                          onClick={() => setGroupColor(th.gradient)}
                          aria-label={locale === "en" ? th.labelEn : th.label}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <input
                  type="text"
                  className="mhub-modal-group-input"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder={sm.groupNamePlaceholder}
                  maxLength={48}
                />

                <input
                  type="text"
                  className="mhub-modal-group-input"
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder={sm.groupDescPlaceholder}
                  maxLength={120}
                />

                <div className="mhub-policy-grid" role="radiogroup" aria-label={sm.joinPolicyAria}>
                  <button
                    type="button"
                    className={`mhub-policy-btn ${joinPolicy === "direct" ? "active" : ""}`}
                    onClick={() => setJoinPolicy("direct")}
                  >
                    <Unlock size={15} />
                    <div>
                      <strong>{sm.directPolicyTitle}</strong>
                      <span>{sm.directPolicySub}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`mhub-policy-btn ${joinPolicy === "approval" ? "active" : ""}`}
                    onClick={() => setJoinPolicy("approval")}
                  >
                    <Lock size={15} />
                    <div>
                      <strong>{sm.approvalPolicyTitle}</strong>
                      <span>{sm.approvalPolicySub}</span>
                    </div>
                  </button>
                </div>

                <div className="mhub-invite-preview">
                  <span className="mhub-invite-label">{sm.inviteCodeLabel}</span>
                  <code>{inviteCode}</code>
                  <button
                    type="button"
                    className="mhub-copy-chip"
                    onClick={handleCopyInviteCode}
                    aria-label={sm.copyInviteCodeAria}
                  >
                    {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedCode ? sm.copied : sm.copy}</span>
                  </button>
                  <button
                    type="button"
                    className="mhub-copy-chip"
                    onClick={() => setInviteCode(generateInviteCode(groupName))}
                    aria-label={sm.regenerateCodeAria}
                  >
                    {sm.newCode}
                  </button>
                </div>
              </div>
            )}

            <div className="mhub-modal-search">
              <Search size={15} />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={
                  hasAccount ? sm.searchFriendsPlaceholder : sm.searchChannelsPlaceholder
                }
              />
              {hasAccount && (
                <button
                  type="button"
                  className={`mhub-online-chip ${onlineOnly ? "active" : ""}`}
                  onClick={() => setOnlineOnly((v) => !v)}
                >
                  {sm.onlineOnly}
                </button>
              )}
            </div>

            {errorMsg && (
              <div className="mhub-modal-error" role="status">
                {errorMsg}
              </div>
            )}

            <div className="mhub-modal-list">
              {!hasAccount ? (
                <>
                  <div className="mhub-modal-notice">
                    <p>{sm.dmRequiresAuth}</p>
                    <Link to="/auth" className="mhub-modal-signin" onClick={onClose}>
                      <LogIn size={15} />
                      <span>{sm.signIn}</span>
                    </Link>
                  </div>
                  <div className="mhub-modal-subhead">{sm.availableChannels}</div>
                  {publicChannels.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="mhub-modal-item"
                      onClick={() => {
                        onOpenExisting(c);
                        onClose();
                      }}
                    >
                      <div
                        className={`mhub-avatar ${c.type}`}
                        style={c.color ? { background: c.color } : undefined}
                      >
                        {c.avatar}
                      </div>
                      <div className="mhub-modal-item-info">
                        <div className="mhub-modal-item-name">{c.name}</div>
                        <div className="mhub-modal-item-sub">{c.preview}</div>
                      </div>
                    </button>
                  ))}
                </>
              ) : loading ? (
                <div className="mhub-modal-empty">{sm.loadingMembers}</div>
              ) : filteredProfiles.length === 0 ? (
                <div className="mhub-modal-empty">{sm.noMatchingMembers}</div>
              ) : (
                filteredProfiles.map((p) => {
                  const checked = selectedIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`mhub-modal-item ${mode === "group" && checked ? "selected" : ""}`}
                      disabled={busy === p.id}
                      onClick={() => {
                        if (mode === "group") toggleMember(p.id);
                        else void handleStartDm(p);
                      }}
                    >
                      <div className={`mhub-avatar ${p.is_online ? "online" : ""}`}>
                        {p.avatar_url || p.display_name[0]?.toUpperCase() || sm.fallbackInitial}
                      </div>
                      <div className="mhub-modal-item-info">
                        <div className="mhub-modal-item-name">{p.display_name}</div>
                        <div className={`mhub-modal-item-status ${p.is_online ? "online" : ""}`}>
                          {p.is_online ? sm.onlineNow : sm.offline}
                        </div>
                      </div>
                      {mode === "group" ? (
                        <span
                          className={`mhub-check-box ${checked ? "checked" : ""}`}
                          aria-hidden="true"
                        >
                          {checked && <Check size={14} />}
                        </span>
                      ) : (
                        busy === p.id && <span className="mhub-modal-busy">...</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {hasAccount && mode === "group" && (
              <button
                type="button"
                className="mhub-create-group-btn"
                disabled={(!groupName.trim() && selectedIds.length === 0) || busy === "group"}
                onClick={handleCreateGroup}
              >
                {busy === "group"
                  ? sm.creatingGroup
                  : selectedIds.length > 0
                    ? interpolate(sm.createGroupWithCount, { count: selectedIds.length })
                    : sm.createGroupNow}
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
