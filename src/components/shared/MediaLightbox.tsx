import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronLeft, ChevronRight, Copy, Download, Eye, Share2, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { useI18n } from "@/lib/i18n";
import { fetchMediaAsFile, shareFilesViaSystem } from "@/lib/otaka-drop";

const OtakaDropModal = lazy(() => import("../drop/OtakaDropModal"));

export type LightboxMediaItem = {
  src: string;
  alt?: string;
  label?: string;
  metaBadge?: string;
};

interface MediaLightboxProps {
  src: string | null;
  alt?: string;
  label?: string;
  items?: LightboxMediaItem[];
  initialIndex?: number;
  allowDownload?: boolean;
  viewOnceNotice?: string;
  onClose: () => void;
}

const MIME_EXT_MAP: Record<string, string> = {
  "image/gif": "gif",
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/svg+xml": "svg",
};

function resolveFileExtension(mimeType: string, sourceUrl: string): string {
  const cleanMime = mimeType.split(";")[0].trim().toLowerCase();
  if (MIME_EXT_MAP[cleanMime]) return MIME_EXT_MAP[cleanMime];
  const urlMatch = /\.([a-zA-Z0-9]{3,4})(?:[?#]|$)/.exec(sourceUrl);
  if (urlMatch?.[1]) return urlMatch[1].toLowerCase();
  return "png";
}

function getTouchDistance(t1: React.Touch, t2: React.Touch): number {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
}

export default function MediaLightbox({
  src,
  alt = "media",
  label,
  items,
  initialIndex = 0,
  allowDownload = true,
  viewOnceNotice,
  onClose,
}: MediaLightboxProps) {
  const { dict } = useI18n();
  const lb = dict.dashboard.lightbox;

  const gallery = useMemo<LightboxMediaItem[]>(() => {
    if (items && items.length > 0) return items.filter((item) => Boolean(item.src));
    if (src) return [{ src, alt, label }];
    return [];
  }, [items, src, alt, label]);

  const isOpen = gallery.length > 0;
  useScrollLock(isOpen);

  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, Math.min(initialIndex, Math.max(0, gallery.length - 1))),
  );
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [gesturing, setGesturing] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);
  const [dropFiles, setDropFiles] = useState<File[] | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeAxisRef = useRef<"x" | "y" | null>(null);
  const pinchRef = useRef<{
    dist: number;
    startScale: number;
    startPan: { x: number; y: number };
    midX: number;
    midY: number;
  } | null>(null);
  const panStartRef = useRef<{
    x: number;
    y: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);
  const tapStartRef = useRef<{ x: number; y: number; hadMultiTouch: boolean } | null>(null);
  const lastTapAtRef = useRef(0);

  const resetZoom = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
    setSwipeOffsetX(0);
    setGesturing(false);
    pinchRef.current = null;
    panStartRef.current = null;
  }, []);

  const clampPan = useCallback((nx: number, ny: number, targetScale: number) => {
    if (targetScale <= 1.02) return { x: 0, y: 0 };
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const maxX = ((targetScale - 1) * rect.width) / 2;
    const maxY = ((targetScale - 1) * rect.height) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  }, []);

  useEffect(() => {
    setActiveIndex(Math.max(0, Math.min(initialIndex, Math.max(0, gallery.length - 1))));
    resetZoom();
    setDownloaded(false);
    setCopiedLink(false);
  }, [initialIndex, src, items, gallery.length, resetZoom]);

  const activeItem = gallery[activeIndex] ?? gallery[0] ?? null;
  const hasMultiple = gallery.length > 1;

  const goPrev = useCallback(() => {
    if (!hasMultiple) return;
    resetZoom();
    setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  }, [gallery.length, hasMultiple, resetZoom]);

  const goNext = useCallback(() => {
    if (!hasMultiple) return;
    resetZoom();
    setActiveIndex((prev) => (prev + 1) % gallery.length);
  }, [gallery.length, hasMultiple, resetZoom]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (hasMultiple && e.key === "ArrowLeft") {
        const isRtl = typeof document !== "undefined" && document.documentElement.dir !== "ltr";
        if (isRtl) goNext();
        else goPrev();
      } else if (hasMultiple && e.key === "ArrowRight") {
        const isRtl = typeof document !== "undefined" && document.documentElement.dir !== "ltr";
        if (isRtl) goPrev();
        else goNext();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, hasMultiple, isOpen, onClose]);

  if (!isOpen || !activeItem || typeof document === "undefined") return null;

  const isHttpUrl = activeItem.src.startsWith("https://") || activeItem.src.startsWith("http://");
  const showDock = isHttpUrl || allowDownload;
  const isZoomed = scale > 1.05;

  const toggleDoubleTapZoom = () => {
    if (scale > 1.05) {
      resetZoom();
    } else {
      setGesturing(false);
      setScale(2.2);
      setPan({ x: 0, y: 0 });
    }
  };

  const handleStageTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      touchStartRef.current = null;
      swipeAxisRef.current = null;
      panStartRef.current = null;
      setSwipeOffsetX(0);
      setGesturing(true);
      tapStartRef.current = { x: 0, y: 0, hadMultiTouch: true };
      pinchRef.current = {
        dist: Math.max(1, getTouchDistance(t1, t2)),
        startScale: scale,
        startPan: pan,
        midX: (t1.clientX + t2.clientX) / 2,
        midY: (t1.clientY + t2.clientY) / 2,
      };
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      pinchRef.current = null;
      setGesturing(true);
      tapStartRef.current = { x: t.clientX, y: t.clientY, hadMultiTouch: false };
      if (isZoomed) {
        panStartRef.current = {
          x: t.clientX,
          y: t.clientY,
          startPanX: pan.x,
          startPanY: pan.y,
        };
        touchStartRef.current = null;
      } else {
        touchStartRef.current = { x: t.clientX, y: t.clientY };
        swipeAxisRef.current = null;
        panStartRef.current = null;
      }
    }
  };

  const handleStageTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.max(1, getTouchDistance(t1, t2));
      const nextScale = Math.max(
        1,
        Math.min(4, pinchRef.current.startScale * (dist / pinchRef.current.dist)),
      );
      const midDx = (t1.clientX + t2.clientX) / 2 - pinchRef.current.midX;
      const midDy = (t1.clientY + t2.clientY) / 2 - pinchRef.current.midY;
      setScale(nextScale);
      setPan(
        clampPan(
          pinchRef.current.startPan.x + midDx,
          pinchRef.current.startPan.y + midDy,
          nextScale,
        ),
      );
      return;
    }

    if (e.touches.length === 1 && panStartRef.current && scale > 1.05) {
      const t = e.touches[0];
      const nx = panStartRef.current.startPanX + (t.clientX - panStartRef.current.x);
      const ny = panStartRef.current.startPanY + (t.clientY - panStartRef.current.y);
      setPan(clampPan(nx, ny, scale));
      return;
    }

    if (e.touches.length === 1 && touchStartRef.current && scale <= 1.05) {
      const t = e.touches[0];
      const dx = t.clientX - touchStartRef.current.x;
      const dy = t.clientY - touchStartRef.current.y;
      if (swipeAxisRef.current === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        swipeAxisRef.current = Math.abs(dy) > Math.abs(dx) * 1.1 ? "y" : "x";
      }
      if (swipeAxisRef.current === "x" && hasMultiple) {
        setSwipeOffsetX(Math.max(-140, Math.min(140, dx)));
      }
    }
  };

  const handleStageTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1 && scale > 1.05) {
      const remaining = e.touches[0];
      pinchRef.current = null;
      panStartRef.current = {
        x: remaining.clientX,
        y: remaining.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
      };
      return;
    }

    if (e.touches.length === 0) {
      const wasMulti = tapStartRef.current?.hadMultiTouch ?? false;
      const endTouch = e.changedTouches[0];
      const movedDist =
        tapStartRef.current && endTouch
          ? Math.hypot(
              endTouch.clientX - tapStartRef.current.x,
              endTouch.clientY - tapStartRef.current.y,
            )
          : 99;

      if (!wasMulti && movedDist < 10) {
        const now = Date.now();
        if (now - lastTapAtRef.current <= 280) {
          lastTapAtRef.current = 0;
          toggleDoubleTapZoom();
        } else {
          lastTapAtRef.current = now;
        }
      }

      if (scale < 1.08) {
        setScale(1);
        setPan({ x: 0, y: 0 });
      } else {
        setPan((cur) => clampPan(cur.x, cur.y, scale));
      }

      if (
        scale <= 1.05 &&
        hasMultiple &&
        swipeAxisRef.current === "x" &&
        Math.abs(swipeOffsetX) >= 48
      ) {
        const isRtl = typeof document !== "undefined" && document.documentElement.dir !== "ltr";
        const forwardSwipe = isRtl ? swipeOffsetX > 0 : swipeOffsetX < 0;
        if (forwardSwipe) goNext();
        else goPrev();
      }

      setSwipeOffsetX(0);
      setGesturing(false);
      pinchRef.current = null;
      panStartRef.current = null;
      touchStartRef.current = null;
      swipeAxisRef.current = null;
      tapStartRef.current = null;
    }
  };

  const handleDownload = async () => {
    try {
      const res = await fetch(activeItem.src);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const ext = resolveFileExtension(blob.type, activeItem.src);
      a.download = `otaka-${Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      const a = document.createElement("a");
      a.href = activeItem.src;
      a.download = `otaka-${Date.now()}`;
      a.target = "_blank";
      a.click();
    }
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 1800);
  };

  const handleCopyUrl = async () => {
    if (!isHttpUrl) return;
    try {
      await navigator.clipboard.writeText(activeItem.src);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1600);
    } catch {
      /* ignore clipboard unavailability */
    }
  };

  const handleShareMedia = async () => {
    try {
      const file = await fetchMediaAsFile(activeItem.src, activeItem.label || "otaka-image");
      const res = await shareFilesViaSystem([file], activeItem.label || "OTAKA");
      if (res === "shared" || res === "cancelled") return;
      setDropFiles([file]);
    } catch {
      setDropFiles([]);
    }
  };

  const frameTransform =
    scale > 1.01
      ? `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`
      : swipeOffsetX
        ? `translate3d(${swipeOffsetX}px, 0, 0)`
        : undefined;

  const modal = (
    <div
      className="ogd-lightbox"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.label || activeItem.alt || lb.previewAria}
    >
      {/* Sleek Glass Top HUD */}
      <div className="ogd-lightbox-topbar" onClick={(e) => e.stopPropagation()}>
        <div className="ogd-lightbox-meta tabular-nums">
          {viewOnceNotice ? (
            <span className="ogd-lightbox-vo-pill">
              <Eye size={13} />
              <span>{viewOnceNotice}</span>
            </span>
          ) : (
            activeItem.label && <span className="ogd-lightbox-title">{activeItem.label}</span>
          )}
          {activeItem.metaBadge && (
            <span className="ogd-lightbox-badge">{activeItem.metaBadge}</span>
          )}
          {hasMultiple && (
            <span className="ogd-lightbox-counter">
              {activeIndex + 1} / {gallery.length}
            </span>
          )}
        </div>

        <button
          type="button"
          className="ogd-lightbox-close"
          onClick={onClose}
          aria-label={lb.closeAria}
        >
          <X size={18} />
        </button>
      </div>

      {/* Stage + Multi-Touch Pinch-to-Zoom + Prev/Next Gallery Controls */}
      <div
        ref={stageRef}
        className="ogd-lightbox-stage"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleStageTouchStart}
        onTouchMove={handleStageTouchMove}
        onTouchEnd={handleStageTouchEnd}
        onTouchCancel={handleStageTouchEnd}
      >
        {hasMultiple && !isZoomed && (
          <button
            type="button"
            className="ogd-lightbox-nav prev"
            onClick={goPrev}
            aria-label={lb.prevAria}
          >
            <ChevronRight size={20} className="ogd-rtl-flip" />
          </button>
        )}

        <div
          className="ogd-lightbox-frame"
          style={{
            transform: frameTransform,
            transition: gesturing ? "none" : "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <img
            key={activeItem.src + activeIndex}
            className={`ogd-lightbox-img ${isZoomed ? "is-zoomed" : ""}`}
            src={activeItem.src}
            alt={activeItem.alt || activeItem.label || "media"}
            referrerPolicy="no-referrer"
            onDoubleClick={toggleDoubleTapZoom}
            draggable={false}
          />
        </div>

        {hasMultiple && !isZoomed && (
          <button
            type="button"
            className="ogd-lightbox-nav next"
            onClick={goNext}
            aria-label={lb.nextAria}
          >
            <ChevronLeft size={20} className="ogd-rtl-flip" />
          </button>
        )}
      </div>

      {/* Bottom Thumbnail Filmstrip + Translucent Glass Dock */}
      {(hasMultiple || showDock) && (
        <div className="ogd-lightbox-bottom" onClick={(e) => e.stopPropagation()}>
          {hasMultiple && (
            <div className="ogd-lightbox-strip">
              {gallery.map((item, idx) => (
                <button
                  key={`${item.src.slice(0, 32)}-${idx}`}
                  type="button"
                  className={`ogd-lightbox-thumb ${idx === activeIndex ? "active" : ""}`}
                  onClick={() => {
                    resetZoom();
                    setActiveIndex(idx);
                  }}
                  aria-label={`${idx + 1} / ${gallery.length}`}
                >
                  <img src={item.src} alt="" />
                </button>
              ))}
            </div>
          )}

          {showDock && (
            <div className="ogd-lightbox-dock">
              {isHttpUrl && (
                <button
                  type="button"
                  className={`ogd-lightbox-tool-btn ${copiedLink ? "active" : ""}`}
                  onClick={() => void handleCopyUrl()}
                  aria-label={lb.copyUrlAria}
                  title={lb.copyUrlTitle}
                >
                  {copiedLink ? <Check size={16} /> : <Copy size={16} />}
                </button>
              )}

              {allowDownload && (
                <button
                  type="button"
                  className="ogd-lightbox-tool-btn"
                  onClick={() => void handleShareMedia()}
                  aria-label={lb.shareAria}
                  title={lb.shareTitle}
                >
                  <Share2 size={16} />
                </button>
              )}

              {allowDownload && (
                <button
                  type="button"
                  className={`ogd-lightbox-download ${downloaded ? "is-done" : ""}`}
                  onClick={() => void handleDownload()}
                >
                  {downloaded ? <Check size={15} /> : <Download size={15} />}
                  <span>{downloaded ? lb.saved : lb.saveImage}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      {createPortal(modal, document.body)}
      {dropFiles !== null && (
        <Suspense fallback={null}>
          <OtakaDropModal
            open
            onClose={() => setDropFiles(null)}
            initialMode="send"
            initialFiles={dropFiles}
          />
        </Suspense>
      )}
    </>
  );
}
