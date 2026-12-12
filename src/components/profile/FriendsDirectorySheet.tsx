import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Clock, MessagesSquare, Search, UserCheck, UserPlus, Users, X } from "lucide-react";
import { getRelationship, type SocialGraphState, type SocialUserProfile } from "@/lib/social-graph";

type DirFilter = "all" | "friends" | "online" | "pending";

type FriendsDirectorySheetProps = {
  open: boolean;
  members: SocialUserProfile[];
  socialGraph: SocialGraphState;
  onClose: () => void;
  onSelectMember: (member: SocialUserProfile) => void;
  onAddFriend: (memberId: string) => void;
  onCancelRequest: (memberId: string) => void;
  onMessageMember: (member: SocialUserProfile) => void;
};

export default function FriendsDirectorySheet({
  open,
  members,
  socialGraph,
  onClose,
  onSelectMember,
  onAddFriend,
  onCancelRequest,
  onMessageMember,
}: FriendsDirectorySheetProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DirFilter>("all");

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setFilter("all");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const counts = useMemo(() => {
    let friends = 0;
    let online = 0;
    let pending = 0;
    for (const m of members) {
      const rel = getRelationship(socialGraph, m.id);
      if (rel.friendship === "friends") friends += 1;
      if (rel.friendship === "pending_sent") pending += 1;
      if (m.online) online += 1;
    }
    return { all: members.length, friends, online, pending };
  }, [members, socialGraph]);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((member) => {
      const rel = getRelationship(socialGraph, member.id);
      if (filter === "friends" && rel.friendship !== "friends") return false;
      if (filter === "online" && !member.online) return false;
      if (filter === "pending" && rel.friendship !== "pending_sent") return false;
      if (!q) return true;
      return (
        member.name.toLowerCase().includes(q) ||
        member.title.toLowerCase().includes(q) ||
        (member.interests ?? "").toLowerCase().includes(q) ||
        (member.city ?? "").toLowerCase().includes(q)
      );
    });
  }, [members, socialGraph, filter, query]);

  if (!open || typeof document === "undefined") return null;

  const FILTER_TABS: Array<{ id: DirFilter; label: string; count: number }> = [
    { id: "all", label: "الكل", count: counts.all },
    { id: "friends", label: "الأصدقاء", count: counts.friends },
    { id: "online", label: "متصلون", count: counts.online },
    { id: "pending", label: "طلبات", count: counts.pending },
  ];

  return createPortal(
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-label="دليل الأصدقاء وأعضاء المجتمع"
      dir="rtl"
    >
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          <Users size={19} />
          <h3>الأصدقاء وأعضاء OTAKA</h3>
        </div>
        <button type="button" className="ogd-fs-close" onClick={onClose} aria-label="إغلاق">
          <X size={19} />
        </button>
      </div>
      <div className="ogd-fs-body">
        <div className="ogd-dir-toolbar">
          <div className="ogd-dir-search-box">
            <Search size={16} className="ogd-dir-search-ico" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالاسم، اللقب، أو الاهتمام..."
              aria-label="البحث عن عضو"
            />
            {query && (
              <button
                type="button"
                className="ogd-dir-search-clear"
                onClick={() => setQuery("")}
                aria-label="مسح البحث"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="ogd-dir-filter-row" role="tablist" aria-label="تصفية الأعضاء">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                className={`ogd-dir-filter-btn ${filter === tab.id ? "active" : ""}`}
                onClick={() => setFilter(tab.id)}
              >
                <span>{tab.label}</span>
                <span className="ogd-dir-filter-count tabular-nums">{tab.count}</span>
              </button>
            ))}
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="ogd-dir-empty">
            <Users size={26} />
            <p>لا يوجد أعضاء مطابقون لخيارات البحث أو التصفية الحالية.</p>
            {(query || filter !== "all") && (
              <button
                type="button"
                className="ogd-dir-reset-btn"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                عرض جميع الأعضاء
              </button>
            )}
          </div>
        ) : (
          <div className="ogd-friends-dir-list">
            {filteredMembers.map((member) => {
              const rel = getRelationship(socialGraph, member.id);
              const initial = member.name.trim()[0]?.toUpperCase() || "أ";
              return (
                <div key={`dir-${member.id}`} className="ogd-friends-dir-row">
                  <button
                    type="button"
                    className="ogd-friends-dir-main"
                    onClick={() => {
                      onClose();
                      onSelectMember(member);
                    }}
                  >
                    <div
                      className="ogd-friends-dir-av"
                      style={
                        member.avatar
                          ? { backgroundImage: `url(${member.avatar})`, color: "transparent" }
                          : { background: member.color }
                      }
                    >
                      {!member.avatar && initial}
                      {member.online && <span className="ogd-dir-online-dot" aria-label="متصل" />}
                    </div>
                    <div className="ogd-friends-dir-info">
                      <strong>{member.name}</strong>
                      <small>
                        {member.title}
                        {member.city ? ` · ${member.city}` : ""}
                      </small>
                    </div>
                  </button>

                  <div className="ogd-friends-dir-actions">
                    {rel.friendship === "friends" ? (
                      <span className="ogd-friends-badge is-friend">
                        <UserCheck size={13} /> أصدقاء
                      </span>
                    ) : rel.friendship === "pending_sent" ? (
                      <button
                        type="button"
                        className="ogd-dir-action-btn"
                        onClick={() => onCancelRequest(member.id)}
                      >
                        <Clock size={13} /> إلغاء الطلب
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="ogd-dir-action-btn primary"
                        onClick={() => onAddFriend(member.id)}
                      >
                        <UserPlus size={13} /> إضافة صديق
                      </button>
                    )}
                    <button
                      type="button"
                      className="ogd-dir-action-btn ogd-dir-msg-btn"
                      onClick={() => {
                        onClose();
                        onMessageMember(member);
                      }}
                      aria-label={`مراسلة ${member.name}`}
                    >
                      <MessagesSquare size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
