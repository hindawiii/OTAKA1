import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronLeft, ChevronRight, Copy, Download, X, ZoomIn, ZoomOut } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { useI18n } from "@/lib/i18n";

export type LightboxMediaItem = {
  src: string;
  alt?: string;
  label?: string;
};

interface MediaLightboxProps {
  src: string | null;
  alt?: string;
  label?: string;
  items?: LightboxMediaItem[];
  initialIndex?: number;
  allowDownload?: boolean;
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

export default function MediaLightbox({
  src,
  alt = "media",
  label,
  items,
  initialIndex = 0,
  allowDownload = true,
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
  const [zoomed, setZoomed] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setActiveIndex(Math.max(0, Math.min(initialIndex, Math.max(0, gallery.length - 1))));
    setZoomed(false);
    setDownloaded(false);
    setCopiedLink(false);
  }, [initialIndex, src, items, gallery.length]);

  const activeItem = gallery[activeIndex] ?? gallery[0] ?? null;
  const hasMultiple = gallery.length > 1;

  const goPrev = () => {
    if (!hasMultiple) return;
    setZoomed(false);
    setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    setZoomed(false);
    setActiveIndex((prev) => (prev + 1) % gallery.length);
  };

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
  });

  if (!isOpen || !activeItem || typeof document === "undefined") return null;

  const isHttpUrl = activeItem.src.startsWith("https://") || activeItem.src.startsWith("http://");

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
          {activeItem.label && <span className="ogd-lightbox-title">{activeItem.label}</span>}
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

      {/* Stage + Prev/Next Gallery Controls */}
      <div className="ogd-lightbox-stage" onClick={(e) => e.stopPropagation()}>
        {hasMultiple && (
          <button
            type="button"
            className="ogd-lightbox-nav prev"
            onClick={goPrev}
            aria-label={lb.prevAria}
          >
            <ChevronRight size={20} className="ogd-rtl-flip" />
          </button>
        )}

        <div className={`ogd-lightbox-frame ${zoomed ? "is-zoomed" : ""}`}>
          <img
            className={`ogd-lightbox-img ${zoomed ? "is-zoomed" : ""}`}
            src={activeItem.src}
            alt={activeItem.alt || activeItem.label || "media"}
            referrerPolicy="no-referrer"
            onClick={() => setZoomed((z) => !z)}
          />
        </div>

        {hasMultiple && (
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

      {/* Compact Translucent Glass Bottom Dock */}
      <div className="ogd-lightbox-dock" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={`ogd-lightbox-tool-btn ${zoomed ? "active" : ""}`}
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? lb.zoomOutAria : lb.zoomInAria}
          title={zoomed ? lb.zoomOutTitle : lb.zoomInTitle}
        >
          {zoomed ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
        </button>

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
            className={`ogd-lightbox-download ${downloaded ? "is-done" : ""}`}
            onClick={() => void handleDownload()}
          >
            {downloaded ? <Check size={15} /> : <Download size={15} />}
            <span>{downloaded ? lb.saved : lb.saveImage}</span>
          </button>
        )}
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
