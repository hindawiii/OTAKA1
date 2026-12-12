import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Bell, CheckCheck, X } from "lucide-react";
import type { SmartNotification } from "@/lib/smart-notifications";
import { getNotifMeta } from "./notif-meta";

type NotifFilter = "all" | "unread" | "chats" | "activity";

type NotificationsHubSheetProps = {
  open: boolean;
  notifications: SmartNotification[];
  unreadCount: number;
  onClose: () => void;
  onMarkAllRead: () => void;
  onExecuteAction: (notif: SmartNotification) => void;
  onDismiss: (id: string) => void;
};

function isRecentNotif(n: SmartNotification): boolean {
  const lbl = n.timeLabel.trim();
  return !n.read || lbl === "الآن" || lbl.includes("د");
}

export default function NotificationsHubSheet({
  open,
  notifications,
  unreadCount,
  onClose,
  onMarkAllRead,
  onExecuteAction,
  onDismiss,
}: NotificationsHubSheetProps) {
  const [filter, setFilter] = useState<NotifFilter>("all");

  useEffect(() => {
    if (!open) return;
    setFilter("all");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const counts = useMemo(() => {
    let chats = 0;
    let activity = 0;
    for (const n of notifications) {
      if (n.category === "message" || n.category === "group") chats += 1;
      else activity += 1;
    }
    return {
      all: notifications.length,
      unread: unreadCount,
      chats,
      activity,
    };
  }, [notifications, unreadCount]);

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "unread") return !n.read;
      if (filter === "chats") return n.category === "message" || n.category === "group";
      if (filter === "activity") return n.category === "anime" || n.category === "achievement";
      return true;
    });
  }, [notifications, filter]);

  const grouped = useMemo(() => {
    const recent: SmartNotification[] = [];
    const earlier: SmartNotification[] = [];
    for (const n of filtered) {
      if (isRecentNotif(n)) recent.push(n);
      else earlier.push(n);
    }
    const sections: Array<{ id: string; label: string; items: SmartNotification[] }> = [];
    if (recent.length > 0) sections.push({ id: "recent", label: "جديد الآن", items: recent });
    if (earlier.length > 0)
      sections.push({ id: "earlier", label: "اليوم وسابقاً", items: earlier });
    return sections;
  }, [filtered]);

  if (!open || typeof document === "undefined") return null;

  const FILTER_TABS: Array<{ id: NotifFilter; label: string; count: number }> = [
    { id: "all", label: "الكل", count: counts.all },
    { id: "unread", label: "غير مقروء", count: counts.unread },
    { id: "chats", label: "المحادثات", count: counts.chats },
    { id: "activity", label: "الأنمي والغرف", count: counts.activity },
  ];

  return createPortal(
    <>
      <div className="ogd-settings-backdrop" onClick={onClose} />
      <div
        className="ogd-settings-menu ogd-notif-hub"
        role="dialog"
        aria-modal="true"
        aria-label="مركز الإشعارات الذكي"
        dir="rtl"
      >
        <div className="ogd-settings-head">
          <div className="ogd-notif-head-title">
            <span>الإشعارات</span>
            {unreadCount > 0 && (
              <span className="ogd-notif-count-pill tabular-nums">
                {unreadCount > 99 ? "99+" : unreadCount} جديد
              </span>
            )}
          </div>
          <div className="ogd-notif-head-actions">
            {unreadCount > 0 && (
              <button
                type="button"
                className="ogd-notif-mark-all"
                onClick={onMarkAllRead}
                title="تحديد الكل كمقروء"
              >
                <CheckCheck size={14} />
                <span>قراءة الكل</span>
              </button>
            )}
            <button
              type="button"
              className="ogd-settings-close"
              onClick={onClose}
              aria-label="إغلاق"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {notifications.length > 0 && (
          <div className="ogd-notif-filters" role="tablist" aria-label="تصفية الإشعارات">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                className={`ogd-notif-filter-btn ${filter === tab.id ? "active" : ""}`}
                onClick={() => setFilter(tab.id)}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className="ogd-notif-filter-count tabular-nums">{tab.count}</span>
                )}
              </button>
            ))}
          </div>
        )}

        {notifications.length === 0 ? (
          <div className="ogd-notif-empty">
            <Bell size={24} />
            <p>لا توجد إشعارات حالياً — كل شيء محدث.</p>
          </div>
        ) : grouped.length === 0 ? (
          <div className="ogd-notif-empty">
            <Bell size={24} />
            <p>لا توجد إشعارات في هذا التصنيف حالياً.</p>
            <button type="button" className="ogd-dir-reset-btn" onClick={() => setFilter("all")}>
              عرض كل الإشعارات
            </button>
          </div>
        ) : (
          <div className="ogd-notif-groups">
            {grouped.map((group) => (
              <section key={group.id} className="ogd-notif-group" aria-label={group.label}>
                <h4 className="ogd-notif-group-title">{group.label}</h4>
                <div className="ogd-notif-list">
                  {group.items.map((n) => {
                    const { Icon, tone } = getNotifMeta(n.category);
                    return (
                      <div key={n.id} className={`ogd-notif-row ${n.read ? "read" : "unread"}`}>
                        <button
                          type="button"
                          className="ogd-notif-open"
                          onClick={() => onExecuteAction(n)}
                        >
                          <span className={`ogd-toast-ico ${tone}`}>
                            <Icon size={16} />
                          </span>
                          <span className="ogd-notif-copy">
                            <span className="ogd-notif-row-head">
                              <strong>{n.title}</strong>
                              <small>{n.timeLabel}</small>
                            </span>
                            <span className="ogd-notif-body">{n.body}</span>
                          </span>
                          {!n.read && <span className="ogd-notif-dot" aria-label="غير مقروء" />}
                        </button>
                        <button
                          type="button"
                          className="ogd-notif-dismiss"
                          onClick={() => onDismiss(n.id)}
                          aria-label="حذف الإشعار"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </>,
    document.body,
  );
}
