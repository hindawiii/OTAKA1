import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Clock, MessagesSquare, Search, UserCheck, UserPlus, Users, X } from "lucide-react";
import {
  getRelationship,
  isMemberFollowingOwner,
  localizeSocialMember,
  type SocialGraphState,
  type SocialUserProfile,
} from "@/lib/social-graph";
import { interpolate, useI18n } from "@/lib/i18n";

export type DirFilter = "all" | "friends" | "followers" | "following" | "online" | "pending";

type FriendsDirectorySheetProps = {
  open: boolean;
  initialFilter?: DirFilter;
  members: SocialUserProfile[];
  socialGraph: SocialGraphState;
  onClose: () => void;
  onSelectMember: (member: SocialUserProfile) => void;
  onAddFriend: (memberId: string) => void;
  onCancelRequest: (memberId: string) => void;
  onToggleFollow?: (memberId: string) => void;
  onMessageMember: (member: SocialUserProfile) => void;
};

export default function FriendsDirectorySheet({
  open,
  initialFilter = "all",
  members,
  socialGraph,
  onClose,
  onSelectMember,
  onAddFriend,
  onCancelRequest,
  onToggleFollow,
  onMessageMember,
}: FriendsDirectorySheetProps) {
  const { locale, dict } = useI18n();
  const fd = dict.dashboard.friendsDir;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DirFilter>(initialFilter);

  const localizedMembers = useMemo(
    () => members.map((m) => localizeSocialMember(m, locale)),
    [members, locale],
  );

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setFilter(initialFilter);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, initialFilter, onClose]);

  const counts = useMemo(() => {
    let friends = 0;
    let followers = 0;
    let following = 0;
    let online = 0;
    let pending = 0;
    for (const m of localizedMembers) {
      const rel = getRelationship(socialGraph, m.id);
      if (rel.friendship === "friends") friends += 1;
      if (isMemberFollowingOwner(socialGraph, m.id)) followers += 1;
      if (rel.following) following += 1;
      if (rel.friendship === "pending_sent") pending += 1;
      if (m.online) online += 1;
    }
    return { all: localizedMembers.length, friends, followers, following, online, pending };
  }, [localizedMembers, socialGraph]);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localizedMembers.filter((member) => {
      const rel = getRelationship(socialGraph, member.id);
      if (filter === "friends" && rel.friendship !== "friends") return false;
      if (filter === "followers" && !isMemberFollowingOwner(socialGraph, member.id)) return false;
      if (filter === "following" && !rel.following) return false;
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
  }, [localizedMembers, socialGraph, filter, query]);

  if (!open || typeof document === "undefined") return null;

  const FILTER_TABS: Array<{ id: DirFilter; label: string; count: number }> = [
    { id: "all", label: fd.tabAll, count: counts.all },
    { id: "friends", label: fd.tabFriends, count: counts.friends },
    { id: "followers", label: fd.tabFollowers, count: counts.followers },
    { id: "following", label: fd.tabFollowing, count: counts.following },
    { id: "online", label: fd.tabOnline, count: counts.online },
    { id: "pending", label: fd.tabPending, count: counts.pending },
  ];

  return createPortal(
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-label={fd.dialogAria}
    >
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          <Users size={19} />
          <h3>{fd.title}</h3>
        </div>
        <button
          type="button"
          className="ogd-fs-close"
          onClick={onClose}
          aria-label={dict.common.close}
        >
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
              placeholder={fd.searchPlaceholder}
              aria-label={fd.searchAria}
            />
            {query && (
              <button
                type="button"
                className="ogd-dir-search-clear"
                onClick={() => setQuery("")}
                aria-label={fd.clearSearchAria}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div
            className="ogd-dir-filter-row otk-scroll-rail"
            role="tablist"
            aria-label={fd.filterAria}
          >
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
            <p>{fd.empty}</p>
            {(query || filter !== "all") && (
              <button
                type="button"
                className="ogd-dir-reset-btn"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                {fd.showAll}
              </button>
            )}
          </div>
        ) : (
          <div className="ogd-friends-dir-list">
            {filteredMembers.map((member) => {
              const rel = getRelationship(socialGraph, member.id);
              const initial = member.name.trim()[0]?.toUpperCase() || dict.common.fallbackInitial;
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
                      {member.online && (
                        <span className="ogd-dir-online-dot" aria-label={fd.onlineAria} />
                      )}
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
                    {(filter === "followers" || filter === "following") && onToggleFollow ? (
                      <button
                        type="button"
                        aria-pressed={rel.following}
                        className={`ogd-dir-action-btn ${rel.following ? "is-following" : "primary"}`}
                        onClick={() => onToggleFollow(member.id)}
                      >
                        {rel.following ? <UserCheck size={13} /> : <UserPlus size={13} />}
                        <span>
                          {rel.following
                            ? fd.followingBtn
                            : isMemberFollowingOwner(socialGraph, member.id)
                              ? fd.followBackBtn
                              : fd.followBtn}
                        </span>
                      </button>
                    ) : rel.friendship === "friends" ? (
                      <span className="ogd-friends-badge is-friend">
                        <UserCheck size={13} /> {fd.badgeFriend}
                      </span>
                    ) : rel.friendship === "pending_sent" ? (
                      <button
                        type="button"
                        className="ogd-dir-action-btn"
                        onClick={() => onCancelRequest(member.id)}
                      >
                        <Clock size={13} /> {fd.cancelRequest}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="ogd-dir-action-btn primary"
                        onClick={() => onAddFriend(member.id)}
                      >
                        <UserPlus size={13} /> {fd.addFriend}
                      </button>
                    )}
                    <button
                      type="button"
                      className="ogd-dir-action-btn ogd-dir-msg-btn"
                      onClick={() => {
                        onClose();
                        onMessageMember(member);
                      }}
                      aria-label={interpolate(fd.messageMemberAria, { name: member.name })}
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
