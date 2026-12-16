import { useMemo, useState } from "react";
import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Link2,
  MapPin,
  Mic,
  Pin,
  Star,
  X,
} from "lucide-react";
import { extractUrls, formatFileSize } from "@/lib/chat-media";
import { localizeMemberDisplay } from "@/lib/group-settings";
import { interpolate, useI18n } from "@/lib/i18n";
import type { ChatMsg } from "./ChatConversation";

export type VaultTab = "media" | "links" | "docs" | "starred" | "pinned";

export default function MediaGalleryDrawer({
  msgs,
  initialTab = "media",
  pinnedIds,
  onJumpToMsg,
  onClose,
}: {
  msgs: ChatMsg[];
  initialTab?: VaultTab;
  pinnedIds: string[];
  onJumpToMsg: (msgId: string) => void;
  onClose: () => void;
}) {
  const { locale, dict } = useI18n();
  const tv = dict.chat.vault;
  const [tab, setTab] = useState<VaultTab>(initialTab);

  const visibleMsgs = useMemo(() => msgs.filter((m) => m.kind !== "system" && !m.deleted), [msgs]);

  const mediaItems = useMemo(
    () => visibleMsgs.filter((m) => Boolean(m.image) && !m.viewOnce),
    [visibleMsgs],
  );

  const linkItems = useMemo(() => {
    const out: { msg: ChatMsg; url: string }[] = [];
    for (const m of visibleMsgs) {
      const urls = extractUrls(m.text);
      for (const u of urls) {
        out.push({ msg: m, url: u });
      }
    }
    return out;
  }, [visibleMsgs]);

  const docItems = useMemo(
    () => visibleMsgs.filter((m) => Boolean(m.file || m.audio || m.location)),
    [visibleMsgs],
  );

  const starredItems = useMemo(() => visibleMsgs.filter((m) => Boolean(m.starred)), [visibleMsgs]);

  const pinnedItems = useMemo(
    () => visibleMsgs.filter((m) => pinnedIds.includes(m.id) || m.pinned),
    [visibleMsgs, pinnedIds],
  );

  const tabs: { id: VaultTab; label: string; count: number; Icon: typeof ImageIcon }[] = [
    { id: "media", label: tv.tabs.media, count: mediaItems.length, Icon: ImageIcon },
    { id: "links", label: tv.tabs.links, count: linkItems.length, Icon: Link2 },
    { id: "docs", label: tv.tabs.docs, count: docItems.length, Icon: FileText },
    { id: "starred", label: tv.tabs.starred, count: starredItems.length, Icon: Star },
    { id: "pinned", label: tv.tabs.pinned, count: pinnedItems.length, Icon: Pin },
  ];

  const jump = (id: string) => {
    onClose();
    onJumpToMsg(id);
  };

  return (
    <div className="ogc-vault-overlay" role="dialog" aria-label={tv.dialogAria}>
      <div className="ogc-vault-head">
        <h3>{tv.title}</h3>
        <button
          type="button"
          className="ogc-vault-close"
          onClick={onClose}
          aria-label={tv.closeAria}
        >
          <X size={18} />
        </button>
      </div>

      <div className="ogc-vault-tabs" role="tablist">
        {tabs.map(({ id, label, count, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`ogc-vault-tab ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            <Icon size={14} />
            <span>{label}</span>
            <small>{count}</small>
          </button>
        ))}
      </div>

      <div className="ogc-vault-body">
        {tab === "media" &&
          (mediaItems.length === 0 ? (
            <div className="ogc-vault-empty">{tv.emptyMedia}</div>
          ) : (
            <div className="ogc-vault-media-grid">
              {mediaItems.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="ogc-vault-media-tile"
                  onClick={() => jump(m.id)}
                  title={m.text || tv.photoFallback}
                >
                  <img src={m.image?.dataUrl} alt={m.text || tv.photoFallback} />
                </button>
              ))}
            </div>
          ))}

        {tab === "links" &&
          (linkItems.length === 0 ? (
            <div className="ogc-vault-empty">{tv.emptyLinks}</div>
          ) : (
            <div className="ogc-vault-list">
              {linkItems.map(({ msg, url }, idx) => (
                <div key={`${msg.id}-${idx}`} className="ogc-vault-row">
                  <button type="button" className="ogc-vault-row-main" onClick={() => jump(msg.id)}>
                    <Link2 size={16} className="ogc-vault-ico" />
                    <div className="ogc-vault-row-copy">
                      <strong>{url}</strong>
                      <small>
                        {msg.senderName
                          ? localizeMemberDisplay(msg.senderName, undefined, locale).name
                          : msg.from === "me"
                            ? tv.you
                            : tv.friend}{" "}
                        · {tv.tapToJump}
                      </small>
                    </div>
                  </button>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ogc-vault-ext"
                    aria-label={tv.openLinkAria}
                  >
                    <ExternalLink size={15} />
                  </a>
                </div>
              ))}
            </div>
          ))}

        {tab === "docs" &&
          (docItems.length === 0 ? (
            <div className="ogc-vault-empty">{tv.emptyDocs}</div>
          ) : (
            <div className="ogc-vault-list">
              {docItems.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="ogc-vault-row ogc-vault-row-btn"
                  onClick={() => jump(m.id)}
                >
                  {m.file ? (
                    <FileText size={16} className="ogc-vault-ico" />
                  ) : m.location ? (
                    <MapPin size={16} className="ogc-vault-ico" />
                  ) : (
                    <Mic size={16} className="ogc-vault-ico" />
                  )}
                  <div className="ogc-vault-row-copy">
                    <strong>
                      {m.file
                        ? m.file.name
                        : m.location
                          ? m.location.label
                          : interpolate(tv.voiceNoteDuration, { sec: m.audio?.duration ?? 0 })}
                    </strong>
                    <small>
                      {m.file
                        ? formatFileSize(m.file.size)
                        : m.location
                          ? `${m.location.lat.toFixed(4)}, ${m.location.lng.toFixed(4)}`
                          : tv.audioClip}
                    </small>
                  </div>
                </button>
              ))}
            </div>
          ))}

        {(tab === "starred" || tab === "pinned") &&
          ((tab === "starred" ? starredItems : pinnedItems).length === 0 ? (
            <div className="ogc-vault-empty">
              {tab === "starred" ? tv.emptyStarred : tv.emptyPinned}
            </div>
          ) : (
            <div className="ogc-vault-list">
              {(tab === "starred" ? starredItems : pinnedItems).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="ogc-vault-row ogc-vault-row-btn"
                  onClick={() => jump(m.id)}
                >
                  {tab === "starred" ? (
                    <Star size={16} className="ogc-vault-ico star" />
                  ) : (
                    <Pin size={16} className="ogc-vault-ico" />
                  )}
                  <div className="ogc-vault-row-copy">
                    <strong>
                      {m.text || (m.image ? tv.photoFallback : m.file?.name || tv.messageFallback)}
                    </strong>
                    <small>
                      {m.from === "me"
                        ? tv.you
                        : m.senderName
                          ? localizeMemberDisplay(m.senderName, undefined, locale).name
                          : tv.friend}{" "}
                      · {new Date(m.ts).toLocaleDateString(locale === "en" ? "en-US" : "ar-EG")}
                    </small>
                  </div>
                </button>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
