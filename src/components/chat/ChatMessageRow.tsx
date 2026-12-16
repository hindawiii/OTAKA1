import { Fragment, useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  ChevronDown,
  CornerUpLeft,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Forward,
  Languages,
  MapPin,
  Pause,
  Pin,
  Play,
  Reply,
  Star,
} from "lucide-react";
import { extractUrls, formatFileSize } from "@/lib/chat-media";
import { formatDurationClock } from "@/lib/chat-utils";
import { interpolate, useI18n } from "@/lib/i18n";
import { playUiSound } from "@/lib/ui-sounds";
import LinkPreviewCard from "./LinkPreviewCard";
import { getNormalizedReactions, type ChatMsg } from "./chat-conversation-types";

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const lower = text.toLowerCase();
  const qLower = q.toLowerCase();
  const parts: (string | { match: string; idx: number })[] = [];
  let cursor = 0;
  let hit = lower.indexOf(qLower, cursor);
  let k = 0;
  while (hit !== -1) {
    if (hit > cursor) parts.push(text.slice(cursor, hit));
    parts.push({ match: text.slice(hit, hit + q.length), idx: k++ });
    cursor = hit + q.length;
    hit = lower.indexOf(qLower, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts.map((p, i) =>
    typeof p === "string" ? (
      <Fragment key={i}>{p}</Fragment>
    ) : (
      <mark key={`m-${p.idx}`} className="ogc-mark">
        {p.match}
      </mark>
    ),
  );
}

function isJumboEmojiOnly(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length > 24) return false;
  const compact = trimmed.replace(/\s+/g, "");
  if (
    !/^(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)+$/u.test(compact)
  ) {
    return false;
  }
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return [...seg.segment(compact)].length <= 3;
  }
  return [...compact].filter((ch) => ch !== "\uFE0F" && ch !== "\u200D").length <= 3;
}

export function ChatMessageRow({
  msg,
  isNew = false,
  isGroup,
  posClass,
  senderPalette,
  searchQuery,
  highlighted,
  translating,
  fmt,
  refCallback,
  onOpenActions,
  onOpenProfile,
  onOpenImage,
  onReply,
  onJumpReply,
  onView,
  onToggleReaction,
}: {
  msg: ChatMsg;
  isNew?: boolean;
  isGroup: boolean;
  posClass: string;
  senderPalette: { bg: string; text: string };
  searchQuery: string;
  highlighted: boolean;
  translating: boolean;
  fmt: (ts: number) => string;
  refCallback: (el: HTMLDivElement | null) => void;
  onOpenActions: () => void;
  onOpenProfile: () => void;
  onOpenImage: (src: string, caption?: string) => void;
  onReply: () => void;
  onJumpReply: (id: string) => void;
  onView: () => void;
  onToggleReaction: (emoji: string) => void;
}) {
  const { locale, dict } = useI18n();
  const conv = dict.chat.conversation;
  const [dragX, setDragX] = useState(0);
  const [pressing, setPressing] = useState(false);
  const dragXRef = useRef(0);
  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);
  const swipeAxis = useRef<"x" | "y" | null>(null);
  const didTriggerSwipeSound = useRef(false);
  const pressTimer = useRef<number | null>(null);
  const suppressContextUntilRef = useRef(0);
  const [revealed, setRevealed] = useState(!msg.viewOnce || !!msg.viewed);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const reactionEntries = Object.entries(getNormalizedReactions(msg)).filter(
    ([, v]) => v.count > 0,
  );
  const showSenderName =
    isGroup &&
    msg.from === "them" &&
    msg.senderName &&
    (posClass === "group-first" || posClass === "group-single");
  const firstUrl = !msg.deleted && !msg.viewOnce ? extractUrls(msg.text)[0] : undefined;
  const hasVisibleBody = !msg.deleted && !(msg.viewOnce && (!revealed || msg.viewed));
  const hasTranslationBlock = !msg.deleted && (!!msg.translation || translating);
  const isImageOnly =
    hasVisibleBody &&
    !!msg.image?.dataUrl &&
    !msg.text?.trim() &&
    !msg.file &&
    !msg.location &&
    !msg.audio &&
    !firstUrl &&
    !hasTranslationBlock &&
    !msg.replyTo &&
    !msg.forwardedFrom;
  const isJumboEmoji =
    hasVisibleBody &&
    !msg.image?.dataUrl &&
    !msg.file &&
    !msg.location &&
    !msg.audio &&
    !firstUrl &&
    !hasTranslationBlock &&
    !msg.replyTo &&
    !msg.forwardedFrom &&
    !showSenderName &&
    isJumboEmojiOnly(msg.text);
  const isTextEndingBubble =
    hasVisibleBody && !!msg.text?.trim() && !firstUrl && !hasTranslationBlock && !isJumboEmoji;

  const sortedReactions =
    reactionEntries.length > 4
      ? [...reactionEntries].sort(
          (a, b) => Number(b[1].mine) - Number(a[1].mine) || b[1].count - a[1].count,
        )
      : reactionEntries;
  const visibleReactions =
    sortedReactions.length > 4 ? sortedReactions.slice(0, 3) : sortedReactions;
  const hiddenReactionCount = sortedReactions.length > 4 ? sortedReactions.length - 3 : 0;

  const clearLongPress = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const onDown = (x: number, y: number) => {
    setPressing(true);
    dragXRef.current = 0;
    startX.current = x;
    startY.current = y;
    swipeAxis.current = null;
    didTriggerSwipeSound.current = false;
    pressTimer.current = window.setTimeout(() => {
      suppressContextUntilRef.current = Date.now() + 850;
      setPressing(false);
      onOpenActions();
      startX.current = null;
      startY.current = null;
    }, 440);
  };

  const onMove = (x: number, y: number) => {
    if (startX.current == null || startY.current == null) return;
    const dx = x - startX.current;
    const dy = y - startY.current;

    if (swipeAxis.current === null && (Math.abs(dx) > 7 || Math.abs(dy) > 7)) {
      swipeAxis.current = Math.abs(dy) > Math.abs(dx) * 1.15 ? "y" : "x";
      clearLongPress();
      setPressing(false);
    }

    if (swipeAxis.current !== "x" || msg.deleted) return;

    const clamped =
      msg.from === "me" ? Math.min(0, Math.max(-78, dx)) : Math.max(0, Math.min(78, dx));
    if (Math.abs(clamped) >= 44 && !didTriggerSwipeSound.current) {
      didTriggerSwipeSound.current = true;
      playUiSound("swipe");
    }
    dragXRef.current = clamped;
    setDragX(clamped);
  };

  const onUp = () => {
    setPressing(false);
    clearLongPress();
    if (Math.abs(dragXRef.current) >= 44 && !msg.deleted) onReply();
    dragXRef.current = 0;
    setDragX(0);
    startX.current = null;
    startY.current = null;
    swipeAxis.current = null;
    didTriggerSwipeSound.current = false;
  };

  const handleReveal = () => {
    if (msg.viewOnce && !msg.viewed) {
      setRevealed(true);
      window.setTimeout(() => onView(), 4000);
    }
  };

  const togglePlay = () => {
    if (!msg.audio) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(msg.audio.url);
      audioRef.current.onended = () => setPlaying(false);
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      void audioRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <div
      ref={refCallback}
      className={`ogc-msg-wrap ${msg.from === "me" ? "me" : "them"} ${posClass} ${
        reactionEntries.length > 0 ? "has-reacts" : ""
      } ${isNew ? "ogc-msg-enter" : ""}`}
    >
      <div className="ogc-msg-col">
        {!msg.deleted && Math.abs(dragX) > 8 && (
          <span
            className={`ogc-swipe-reply-hint ${Math.abs(dragX) >= 44 ? "ready" : ""}`}
            aria-hidden="true"
          >
            <Reply size={16} />
          </span>
        )}
        <div
          className="ogc-swipe-slider"
          style={{
            transform: dragX ? `translate3d(${dragX}px, 0, 0)` : undefined,
            transition: dragX ? "none" : "transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <div
            className={`ogc-msg ${highlighted ? "highlighted" : ""} ${msg.deleted ? "deleted" : ""} ${
              pressing ? "pressing" : ""
            } ${isImageOnly ? "is-image-only" : ""} ${isJumboEmoji ? "is-jumbo-emoji" : ""}`}
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) onDown(t.clientX, t.clientY);
            }}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (t) onMove(t.clientX, t.clientY);
            }}
            onTouchEnd={onUp}
            onTouchCancel={onUp}
            onMouseDown={(e) => {
              if (e.button === 0) onDown(e.clientX, e.clientY);
            }}
            onMouseMove={(e) => e.buttons === 1 && onMove(e.clientX, e.clientY)}
            onMouseUp={onUp}
            onMouseLeave={() => {
              if (startX.current != null) onUp();
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              if (Date.now() < suppressContextUntilRef.current) return;
              onOpenActions();
            }}
          >
            {!msg.deleted && (
              <button
                type="button"
                className="ogc-msg-quick-btn"
                onTouchStart={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenActions();
                }}
                aria-label={conv.msgOptionsAria}
              >
                <ChevronDown size={14} />
              </button>
            )}

            {showSenderName && (
              <button
                type="button"
                className="ogc-sender-name-btn"
                style={{ color: senderPalette.text }}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenProfile();
                }}
              >
                {msg.senderName}
              </button>
            )}

            {msg.forwardedFrom && !msg.deleted && (
              <div className="ogc-forwarded-tag">
                <Forward size={11} />
                <span>{conv.forwardedTag}</span>
              </div>
            )}

            {msg.replyTo && !msg.deleted && (
              <button
                type="button"
                className="ogc-msg-reply"
                onClick={(e) => {
                  e.stopPropagation();
                  onJumpReply(msg.replyTo!.id);
                }}
              >
                <CornerUpLeft size={11} />
                <span>{msg.replyTo.text}</span>
              </button>
            )}

            {(() => {
              const metaMode = isImageOnly
                ? "is-overlay"
                : isJumboEmoji
                  ? "is-pill"
                  : isTextEndingBubble
                    ? "is-inline"
                    : "is-footer";

              const metaNode = (
                <div
                  className={`ogc-msg-meta ${metaMode}`}
                  title={new Date(msg.ts).toLocaleString(locale === "en" ? "en-US" : "ar-EG")}
                >
                  {msg.starred && !msg.deleted && (
                    <Star size={10} className="ogc-meta-star" fill="currentColor" />
                  )}
                  {msg.pinned && !msg.deleted && <Pin size={10} className="ogc-meta-pin" />}
                  {msg.edited && !msg.deleted && (
                    <span className="ogc-edited-tag">{conv.editedTag}</span>
                  )}
                  <span className="ogc-meta-time">{fmt(msg.ts)}</span>
                  {msg.viewOnce && <Eye size={10} />}
                  {msg.from === "me" && !msg.deleted && (
                    <span
                      className={`ogc-receipt ${msg.status === "read" ? "read" : ""}`}
                      aria-label={conv.sendStatusAria}
                    >
                      {msg.status === "sent" ? <Check size={13} /> : <CheckCheck size={13} />}
                    </span>
                  )}
                </div>
              );

              return (
                <>
                  {msg.deleted ? (
                    <div className="ogc-deleted-text">{conv.deletedMsgText}</div>
                  ) : msg.viewOnce && !revealed ? (
                    <button type="button" className="ogc-view-once-hidden" onClick={handleReveal}>
                      <Eye size={14} />
                      <span>{msg.image ? conv.viewOncePhotoHidden : conv.viewOnceTextHidden}</span>
                    </button>
                  ) : msg.viewOnce && msg.viewed ? (
                    <div className="ogc-view-once-gone">
                      <EyeOff size={14} />
                      <span>{conv.viewOnceExpired}</span>
                    </div>
                  ) : (
                    <>
                      {msg.image?.dataUrl && (
                        <div className="ogc-msg-media-stage">
                          <button
                            type="button"
                            className="ogc-msg-image-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenImage(msg.image!.dataUrl, msg.text || msg.image!.name);
                            }}
                          >
                            <img
                              src={msg.image.dataUrl}
                              alt={msg.text || msg.image.name || conv.photoAlt}
                            />
                          </button>
                          {isImageOnly && metaNode}
                        </div>
                      )}

                      {msg.file && (
                        <div
                          className="ogc-file-card"
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          <span className="ogc-file-ico">
                            <FileText size={18} />
                          </span>
                          <div className="ogc-file-meta">
                            <strong>{msg.file.name}</strong>
                            <small>{formatFileSize(msg.file.size)}</small>
                          </div>
                          {msg.file.dataUrl && (
                            <a
                              href={msg.file.dataUrl}
                              download={msg.file.name}
                              className="ogc-file-dl"
                              aria-label={conv.downloadFileAria}
                            >
                              <Download size={16} />
                            </a>
                          )}
                        </div>
                      )}

                      {msg.location && (
                        <a
                          href={`https://www.google.com/maps?q=${msg.location.lat.toFixed(6)},${msg.location.lng.toFixed(6)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ogc-location-card"
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          <span className="ogc-loc-badge">
                            <MapPin size={18} />
                          </span>
                          <div className="ogc-loc-info">
                            <strong>{msg.location.label}</strong>
                            <small>
                              {msg.location.lat.toFixed(4)}, {msg.location.lng.toFixed(4)}
                            </small>
                          </div>
                          <ExternalLink size={14} className="ogc-loc-ext" />
                        </a>
                      )}

                      {msg.audio && (
                        <div className="ogc-audio">
                          <button
                            type="button"
                            className="ogc-audio-btn"
                            onClick={togglePlay}
                            aria-label={playing ? conv.audioPauseAria : conv.audioPlayAria}
                          >
                            {playing ? <Pause size={16} /> : <Play size={16} />}
                          </button>
                          <div className="ogc-audio-wave">
                            {msg.audio.waveform.map((l, i) => (
                              <span key={i} style={{ height: `${Math.max(4, l * 24)}px` }} />
                            ))}
                          </div>
                          <div className="ogc-audio-dur">
                            {formatDurationClock(msg.audio.duration)}
                          </div>
                        </div>
                      )}

                      {msg.text &&
                        (isTextEndingBubble ? (
                          <div className="ogc-msg-flow">
                            <div className="ogc-msg-text" dir="auto">
                              {highlightMatch(msg.text, searchQuery)}
                            </div>
                            {metaNode}
                          </div>
                        ) : (
                          <div className="ogc-msg-text" dir="auto">
                            {highlightMatch(msg.text, searchQuery)}
                          </div>
                        ))}

                      {firstUrl && <LinkPreviewCard url={firstUrl} />}
                    </>
                  )}

                  {msg.translation && !msg.deleted && (
                    <div className="ogc-msg-translation">
                      <Languages size={11} />
                      <span>{msg.translation}</span>
                    </div>
                  )}

                  {translating && !msg.translation && !msg.deleted && (
                    <div className="ogc-msg-translation loading">
                      <Languages size={11} />
                      <span>{conv.translating}</span>
                    </div>
                  )}

                  {!isImageOnly && !isTextEndingBubble && metaNode}
                </>
              );
            })()}
          </div>
        </div>

        {visibleReactions.length > 0 && !msg.deleted && (
          <div className="ogc-msg-reactions">
            {visibleReactions.map(([emoji, info]) => (
              <button
                key={emoji}
                type="button"
                className={`ogc-react-pill ${info.mine ? "mine" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleReaction(emoji);
                }}
              >
                <span>{emoji}</span>
                {info.count > 1 && <span className="ogc-react-count">{info.count}</span>}
              </button>
            ))}
            {hiddenReactionCount > 0 && (
              <button
                type="button"
                className="ogc-react-pill ogc-react-more"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenActions();
                }}
                aria-label={interpolate(conv.extraReactionsAria, { count: hiddenReactionCount })}
              >
                +{hiddenReactionCount}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
