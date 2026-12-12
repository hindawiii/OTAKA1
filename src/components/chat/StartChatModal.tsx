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
import type { ChatMeta } from "./ChatConversation";
import { INITIAL_CHATS, type ChatThreadItem } from "./chat-seeds";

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
    if (!myId) return;
    let alive = true;
    setLoading(true);
    listOtherProfiles(myId)
      .then((rows) => {
        if (alive) setProfiles(rows);
      })
      .catch(() => {
        if (alive) setErrorMsg("تعذر تحميل قائمة الأعضاء.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [myId]);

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
      INITIAL_CHATS.filter((c) => c.type !== "private").filter((c) => {
        const term = q.trim().toLowerCase();
        return (
          !term || c.name.toLowerCase().includes(term) || c.preview.toLowerCase().includes(term)
        );
      }),
    [q],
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
        avatar: p.avatar_url || p.display_name[0]?.toUpperCase() || "م",
        isGroup: false,
        conversationId: cid,
      });
    } catch {
      setErrorMsg("تعذر بدء المحادثة، حاول مجدداً.");
    } finally {
      setBusy(null);
    }
  };

  const handleCreateGroup = async () => {
    if (!myId || (!groupName.trim() && selectedIds.length === 0)) return;
    setBusy("group");
    setErrorMsg(null);
    try {
      const created = await createGroupChat(myId, {
        name: groupName,
        description: groupDesc,
        avatar: groupEmblem,
        color: groupColor,
        joinPolicy,
        inviteCode,
        memberIds: selectedIds,
      });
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
      setErrorMsg("تعذر إنشاء المجموعة، حاول مجدداً.");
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
      setErrorMsg("أدخل رمز الدعوة أولاً.");
      return;
    }

    const matchedSeed = INITIAL_CHATS.find(
      (c) => c.type === "group" && c.inviteCode?.toUpperCase() === clean,
    );
    if (!matchedSeed) {
      setErrorMsg("رمز الدعوة غير مطابق لأي مجموعة متاحة حالياً.");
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
              name: myId ? "عضو OTAKA" : "زائر المراجعة",
              avatar: "ع",
              requestedAt: Date.now(),
              note: "طلب انضمام عبر رمز الدعوة",
            },
          ],
        });
      }
      setInviteStatus(`تم إرسال طلب الانضمام إلى «${matchedSeed.name}» — بانتظار موافقة المشرف.`);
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
      <div className="mhub-modal" dir="rtl" role="dialog" aria-label="محادثة جديدة">
        <div className="mhub-modal-head">
          <div className="mhub-modal-title">
            <MessageSquarePlus size={18} />
            <span>بدء محادثة أو مجموعة</span>
          </div>
          <button type="button" className="mhub-modal-close" onClick={onClose} aria-label="إغلاق">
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
            {hasAccount ? "محادثة فردية" : "القنوات"}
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
            <span>مجموعة جديدة</span>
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
            <span>رمز دعوة</span>
          </button>
        </div>

        {mode === "invite" ? (
          <div className="mhub-invite-panel">
            <p className="mhub-invite-hint">
              أدخل رمز دعوة المجموعة للانضمام المباشر أو إرسال طلب قبول ذكي للمشرف (جرّب{" "}
              <code>OTK-NRTO-2026</code> أو <code>OTK-AOT-2026</code>).
            </p>
            <div className="mhub-invite-input-row">
              <input
                type="text"
                className="mhub-modal-group-input"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="مثال: OTK-AOT-2026"
                dir="ltr"
              />
              <button type="button" className="mhub-invite-join-btn" onClick={handleJoinByCode}>
                انضمام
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
            <p>
              إنشاء المجموعات الخاصة، تعيين المشرفين، وإدارة طلبات الانضمام الذكي متاحة بعد تسجيل
              الدخول لحماية خصوصية الأعضاء.
            </p>
            <Link to="/auth" className="mhub-modal-signin" onClick={onClose}>
              <LogIn size={15} />
              <span>تسجيل الدخول لإنشاء مجموعة</span>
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
                    <div className="mhub-emblem-row" aria-label="اختر رمز المجموعة">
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
                    <div className="mhub-color-row" aria-label="اختر لون الشعار">
                      {GROUP_THEME_PRESETS.map((th) => (
                        <button
                          key={th.id}
                          type="button"
                          className={`mhub-color-dot ${groupColor === th.gradient ? "active" : ""}`}
                          style={{ background: th.gradient }}
                          onClick={() => setGroupColor(th.gradient)}
                          aria-label={th.label}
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
                  placeholder="اسم المجموعة (مثال: نادي نقاش ون بيس)"
                  maxLength={48}
                />

                <input
                  type="text"
                  className="mhub-modal-group-input"
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder="وصف قصير لهدف المجموعة (اختياري)..."
                  maxLength={120}
                />

                <div className="mhub-policy-grid" role="radiogroup" aria-label="سياسة الانضمام">
                  <button
                    type="button"
                    className={`mhub-policy-btn ${joinPolicy === "direct" ? "active" : ""}`}
                    onClick={() => setJoinPolicy("direct")}
                  >
                    <Unlock size={15} />
                    <div>
                      <strong>انضمام مباشر</strong>
                      <span>دخول فوري بالرابط</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`mhub-policy-btn ${joinPolicy === "approval" ? "active" : ""}`}
                    onClick={() => setJoinPolicy("approval")}
                  >
                    <Lock size={15} />
                    <div>
                      <strong>قبول ذكي</strong>
                      <span>بموافقة المشرف</span>
                    </div>
                  </button>
                </div>

                <div className="mhub-invite-preview">
                  <span className="mhub-invite-label">رمز الدعوة:</span>
                  <code>{inviteCode}</code>
                  <button
                    type="button"
                    className="mhub-copy-chip"
                    onClick={handleCopyInviteCode}
                    aria-label="نسخ رمز الدعوة"
                  >
                    {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedCode ? "نُسخ" : "نسخ"}</span>
                  </button>
                  <button
                    type="button"
                    className="mhub-copy-chip"
                    onClick={() => setInviteCode(generateInviteCode(groupName))}
                    aria-label="تجديد الرمز"
                  >
                    جديد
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
                placeholder={hasAccount ? "ابحث عن أصدقاء لإضافتهم..." : "ابحث في قنوات المجتمع..."}
              />
              {hasAccount && (
                <button
                  type="button"
                  className={`mhub-online-chip ${onlineOnly ? "active" : ""}`}
                  onClick={() => setOnlineOnly((v) => !v)}
                >
                  المتصلون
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
                    <p>المحادثات الخاصة الفردية متاحة بعد تسجيل الدخول لحماية خصوصية الأعضاء.</p>
                    <Link to="/auth" className="mhub-modal-signin" onClick={onClose}>
                      <LogIn size={15} />
                      <span>تسجيل الدخول</span>
                    </Link>
                  </div>
                  <div className="mhub-modal-subhead">قنوات المجتمع المتاحة</div>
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
                <div className="mhub-modal-empty">جاري تحميل الأعضاء...</div>
              ) : filteredProfiles.length === 0 ? (
                <div className="mhub-modal-empty">لا يوجد أعضاء مطابقون لبحثك حالياً.</div>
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
                        {p.avatar_url || p.display_name[0]?.toUpperCase() || "م"}
                      </div>
                      <div className="mhub-modal-item-info">
                        <div className="mhub-modal-item-name">{p.display_name}</div>
                        <div className={`mhub-modal-item-status ${p.is_online ? "online" : ""}`}>
                          {p.is_online ? "متصل الآن" : "غير متصل"}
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
                  ? "جاري الإنشاء..."
                  : selectedIds.length > 0
                    ? `إنشاء المجموعة (${selectedIds.length} أعضاء)`
                    : "إنشاء المجموعة الآن"}
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
