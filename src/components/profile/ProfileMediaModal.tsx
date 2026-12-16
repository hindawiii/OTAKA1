import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  Camera,
  Check,
  Columns2,
  Eye,
  Image as ImageIcon,
  Link2,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  DEFAULT_MEDIA_FOCAL,
  fileToCompressedDataUrl,
  getMediaCropStyle,
  isDefaultMediaFocal,
  MAX_MEDIA_ZOOM,
  normalizeMediaFocal,
  validateMediaImageUrl,
  type CoverMode,
  type MediaFocalCrop,
  type ProfileMediaConfig,
} from "../../lib/profile-customization";
import { useI18n } from "../../lib/i18n";

type StudioMode = "avatar" | "cover";
type FocalSlot = "avatar" | "coverPrimary" | "coverSecondary";

type GestureState =
  | {
      mode: "pan";
      slot: FocalSlot;
      startX: number;
      startY: number;
      width: number;
      height: number;
      startFocal: MediaFocalCrop;
    }
  | {
      mode: "pinch";
      slot: FocalSlot;
      startDistance: number;
      startCenterX: number;
      startCenterY: number;
      width: number;
      height: number;
      startFocal: MediaFocalCrop;
    };

type ProfileMediaModalProps = {
  open: boolean;
  mode: StudioMode;
  media: ProfileMediaConfig;
  userInitial: string;
  userColor: string;
  userName: string;
  suppressEscape?: boolean;
  onClose: () => void;
  onSave: (next: ProfileMediaConfig) => void;
  onInspectImage?: (src: string, label?: string) => void;
};

function readSlotFocal(config: ProfileMediaConfig, slot: FocalSlot): MediaFocalCrop {
  if (slot === "avatar") return normalizeMediaFocal(config.avatarFocal);
  if (slot === "coverPrimary") return normalizeMediaFocal(config.coverPrimaryFocal);
  return normalizeMediaFocal(config.coverSecondaryFocal);
}

function patchSlotFocal(
  config: ProfileMediaConfig,
  slot: FocalSlot,
  focal: MediaFocalCrop,
): ProfileMediaConfig {
  const normalized = normalizeMediaFocal(focal);
  if (slot === "avatar") return { ...config, avatarFocal: normalized };
  if (slot === "coverPrimary") return { ...config, coverPrimaryFocal: normalized };
  return { ...config, coverSecondaryFocal: normalized };
}

export default function ProfileMediaModal({
  open,
  mode,
  media,
  userInitial,
  userColor,
  userName,
  suppressEscape = false,
  onClose,
  onSave,
  onInspectImage,
}: ProfileMediaModalProps) {
  const { dict } = useI18n();
  const ms = dict.dashboard.mediaStudio;
  const [draft, setDraft] = useState<ProfileMediaConfig>(media);
  const [busySlot, setBusySlot] = useState<FocalSlot | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [autoSlideIndex, setAutoSlideIndex] = useState<0 | 1>(0);
  const [activeCoverSlot, setActiveCoverSlot] = useState<"coverPrimary" | "coverSecondary">(
    "coverPrimary",
  );
  const [draggingSlot, setDraggingSlot] = useState<FocalSlot | null>(null);
  const [hudZoom, setHudZoom] = useState<{ slot: FocalSlot; zoom: number } | null>(null);
  const [avatarUrlInput, setAvatarUrlInput] = useState("");
  const [cover1UrlInput, setCover1UrlInput] = useState("");
  const [cover2UrlInput, setCover2UrlInput] = useState("");

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const cover1InputRef = useRef<HTMLInputElement>(null);
  const cover2InputRef = useRef<HTMLInputElement>(null);
  const avatarStageRef = useRef<HTMLDivElement>(null);
  const coverStageRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureRef = useRef<GestureState | null>(null);
  const draftRef = useRef<ProfileMediaConfig>(draft);
  const hudTimerRef = useRef<number | null>(null);
  const initSessionRef = useRef<string | null>(null);

  draftRef.current = draft;

  const showZoomHud = useCallback((slot: FocalSlot, zoom: number) => {
    setHudZoom({ slot, zoom });
    if (hudTimerRef.current !== null) {
      window.clearTimeout(hudTimerRef.current);
    }
    hudTimerRef.current = window.setTimeout(() => {
      setHudZoom(null);
      hudTimerRef.current = null;
    }, 1100);
  }, []);

  useEffect(() => {
    return () => {
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) {
      initSessionRef.current = null;
      pointersRef.current.clear();
      gestureRef.current = null;
      setDraggingSlot(null);
      setHudZoom(null);
      return;
    }
    const sessionKey = `${mode}`;
    if (initSessionRef.current === sessionKey) return;
    initSessionRef.current = sessionKey;

    setDraft(media);
    setUploadError(null);
    setAutoSlideIndex(0);
    setActiveCoverSlot("coverPrimary");
    setAvatarUrlInput("");
    setCover1UrlInput("");
    setCover2UrlInput("");
  }, [open, media, mode]);

  useEffect(() => {
    if (!open || mode !== "cover" || draft.coverMode !== "auto" || draggingSlot) return;
    if (!draft.coverPrimary && !draft.coverSecondary) return;
    const timer = window.setInterval(() => {
      setAutoSlideIndex((prev) => (prev === 0 ? 1 : 0));
    }, 3800);
    return () => window.clearInterval(timer);
  }, [open, mode, draft.coverMode, draft.coverPrimary, draft.coverSecondary, draggingSlot]);

  useEffect(() => {
    if (!open || suppressEscape) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, suppressEscape, onClose]);

  const isDual = draft.coverMode === "dual";
  const isAuto = draft.coverMode === "auto";
  const needsSecondSlot = isDual || isAuto;

  const resolvedCoverTarget: "coverPrimary" | "coverSecondary" =
    needsSecondSlot && activeCoverSlot === "coverSecondary" && draft.coverSecondary
      ? "coverSecondary"
      : draft.coverPrimary
        ? "coverPrimary"
        : draft.coverSecondary && needsSecondSlot
          ? "coverSecondary"
          : "coverPrimary";

  useEffect(() => {
    if (!open) return;

    const targetEl = mode === "avatar" ? avatarStageRef.current : coverStageRef.current;
    if (!targetEl) return;

    const handleWheel = (e: WheelEvent) => {
      const cur = draftRef.current;
      let slot: FocalSlot = "avatar";
      if (mode === "cover") {
        const hitPane = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-focal-slot]");
        const hitAttr = hitPane?.dataset.focalSlot;
        slot =
          hitAttr === "coverSecondary"
            ? "coverSecondary"
            : hitAttr === "coverPrimary"
              ? "coverPrimary"
              : resolvedCoverTarget;
      }

      const hasTargetImage =
        slot === "avatar"
          ? Boolean(cur.avatarUrl)
          : slot === "coverPrimary"
            ? Boolean(cur.coverPrimary)
            : Boolean(cur.coverSecondary);

      if (!hasTargetImage) return;

      e.preventDefault();
      const delta = Math.max(-0.22, Math.min(0.22, -e.deltaY * 0.002));
      const baseFocal = readSlotFocal(cur, slot);
      const nextFocal = normalizeMediaFocal({
        ...baseFocal,
        zoom: Math.min(MAX_MEDIA_ZOOM, Math.max(1, baseFocal.zoom + delta)),
      });
      setDraft((prev) => patchSlotFocal(prev, slot, nextFocal));
      if (slot === "coverPrimary" || slot === "coverSecondary") {
        setActiveCoverSlot(slot);
      }
      showZoomHud(slot, nextFocal.zoom);
    };

    targetEl.addEventListener("wheel", handleWheel, { passive: false });
    return () => targetEl.removeEventListener("wheel", handleWheel);
  }, [open, mode, resolvedCoverTarget, showZoomHud]);

  if (!open) return null;

  const handlePickFile = async (slot: FocalSlot, file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setBusySlot(slot);
    try {
      const dataUrl = await fileToCompressedDataUrl(file, slot === "avatar" ? 640 : 1200);
      setDraft((prev) => {
        if (slot === "avatar") {
          return { ...prev, avatarUrl: dataUrl, avatarFocal: DEFAULT_MEDIA_FOCAL };
        }
        if (slot === "coverPrimary") {
          return { ...prev, coverPrimary: dataUrl, coverPrimaryFocal: DEFAULT_MEDIA_FOCAL };
        }
        return {
          ...prev,
          coverSecondary: dataUrl,
          coverSecondaryFocal: DEFAULT_MEDIA_FOCAL,
          coverMode: prev.coverMode === "single" ? "dual" : prev.coverMode,
        };
      });
      if (slot === "coverSecondary") {
        setActiveCoverSlot("coverSecondary");
        setAutoSlideIndex(1);
      } else if (slot === "coverPrimary") {
        setActiveCoverSlot("coverPrimary");
        setAutoSlideIndex(0);
      }
    } catch (err) {
      if (err instanceof Error && err.message === "ANIMATED_TOO_LARGE") {
        setUploadError(ms.animatedTooLarge);
      } else {
        setUploadError(ms.readFailed);
      }
    } finally {
      setBusySlot(null);
    }
  };

  const handleApplyImageUrl = (slot: FocalSlot, rawUrl: string) => {
    const valid = validateMediaImageUrl(rawUrl);
    if (!valid) {
      setUploadError(ms.invalidUrl);
      return;
    }
    setUploadError(null);
    setDraft((prev) => {
      if (slot === "avatar") {
        return { ...prev, avatarUrl: valid, avatarFocal: DEFAULT_MEDIA_FOCAL };
      }
      if (slot === "coverPrimary") {
        return { ...prev, coverPrimary: valid, coverPrimaryFocal: DEFAULT_MEDIA_FOCAL };
      }
      return {
        ...prev,
        coverSecondary: valid,
        coverSecondaryFocal: DEFAULT_MEDIA_FOCAL,
        coverMode: prev.coverMode === "single" ? "dual" : prev.coverMode,
      };
    });
    if (slot === "avatar") setAvatarUrlInput("");
    if (slot === "coverPrimary") {
      setCover1UrlInput("");
      setActiveCoverSlot("coverPrimary");
      setAutoSlideIndex(0);
    }
    if (slot === "coverSecondary") {
      setCover2UrlInput("");
      setActiveCoverSlot("coverSecondary");
      setAutoSlideIndex(1);
    }
  };

  const handleStartDrag = (
    slot: FocalSlot,
    hasImage: boolean,
    e: ReactPointerEvent<HTMLElement>,
  ) => {
    if (!hasImage) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore pointer capture refusal */
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const rect = e.currentTarget.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);

    if (slot === "coverPrimary" || slot === "coverSecondary") {
      setActiveCoverSlot(slot);
    }
    setDraggingSlot(slot);

    if (pointersRef.current.size >= 2) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const startDistance = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      const startFocal = readSlotFocal(draftRef.current, slot);
      gestureRef.current = {
        mode: "pinch",
        slot,
        startDistance,
        startCenterX: (p1.x + p2.x) / 2,
        startCenterY: (p1.y + p2.y) / 2,
        width,
        height,
        startFocal,
      };
      showZoomHud(slot, startFocal.zoom);
      return;
    }

    gestureRef.current = {
      mode: "pan",
      slot,
      startX: e.clientX,
      startY: e.clientY,
      width,
      height,
      startFocal: readSlotFocal(draftRef.current, slot),
    };
  };

  const handleMoveDrag = (e: ReactPointerEvent<HTMLElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const g = gestureRef.current;
    if (!g) return;

    if (g.mode === "pinch" && pointersRef.current.size >= 2) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const dist = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      const centerX = (p1.x + p2.x) / 2;
      const centerY = (p1.y + p2.y) / 2;
      const nextZoom = Math.min(
        MAX_MEDIA_ZOOM,
        Math.max(1, g.startFocal.zoom * (dist / g.startDistance)),
      );
      const dx = centerX - g.startCenterX;
      const dy = centerY - g.startCenterY;
      const scaleFactor = Math.max(1, nextZoom);
      const nextFocal = normalizeMediaFocal({
        x: g.startFocal.x - (dx / g.width) * (100 / scaleFactor),
        y: g.startFocal.y - (dy / g.height) * (100 / scaleFactor),
        zoom: nextZoom,
      });
      setDraft((prev) => patchSlotFocal(prev, g.slot, nextFocal));
      showZoomHud(g.slot, nextFocal.zoom);
      return;
    }

    if (g.mode === "pan") {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      const scaleFactor = Math.max(1, g.startFocal.zoom);
      const nextFocal = normalizeMediaFocal({
        x: g.startFocal.x - (dx / g.width) * (100 / scaleFactor),
        y: g.startFocal.y - (dy / g.height) * (100 / scaleFactor),
        zoom: g.startFocal.zoom,
      });
      setDraft((prev) => patchSlotFocal(prev, g.slot, nextFocal));
    }
  };

  const handleEndDrag = (e: ReactPointerEvent<HTMLElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.delete(e.pointerId);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* ignore pointer capture release error */
    }

    const g = gestureRef.current;
    if (pointersRef.current.size === 1 && g) {
      const [remaining] = Array.from(pointersRef.current.values());
      gestureRef.current = {
        mode: "pan",
        slot: g.slot,
        startX: remaining.x,
        startY: remaining.y,
        width: g.width,
        height: g.height,
        startFocal: readSlotFocal(draftRef.current, g.slot),
      };
      return;
    }

    if (pointersRef.current.size === 0) {
      gestureRef.current = null;
      setDraggingSlot(null);
    }
  };

  const handleConfirmSave = () => {
    onSave(draft);
    onClose();
  };

  const setCoverMode = (nextMode: CoverMode) => {
    setDraft((prev) => ({ ...prev, coverMode: nextMode }));
    if (nextMode === "single") {
      setActiveCoverSlot("coverPrimary");
      setAutoSlideIndex(0);
    }
  };

  const avatarFocal = readSlotFocal(draft, "avatar");
  const primaryFocal = readSlotFocal(draft, "coverPrimary");
  const secondaryFocal = readSlotFocal(draft, "coverSecondary");

  const activeCoverHasImage =
    resolvedCoverTarget === "coverSecondary"
      ? Boolean(draft.coverSecondary)
      : Boolean(draft.coverPrimary);
  const activeCoverFocal = resolvedCoverTarget === "coverSecondary" ? secondaryFocal : primaryFocal;

  const modal = (
    <div
      className="ogd-studio-modal-shell"
      onClick={() => {
        if (!suppressEscape) onClose();
      }}
    >
      <div
        className="ogd-fullscreen-modal ogd-fullscreen-modal--studio"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ogd-studio-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ogd-fs-head">
          <div className="ogd-fs-title">
            <Camera size={19} />
            <h3 id="ogd-studio-title">{mode === "avatar" ? ms.avatarTitle : ms.coverTitle}</h3>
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
          {uploadError && <p className="ogd-studio-error">{uploadError}</p>}

          {mode === "avatar" ? (
            <div className="ogd-avatar-studio-wrap">
              <div className="ogd-avatar-studio-preview">
                {hudZoom?.slot === "avatar" && (
                  <span className="ogd-studio-zoom-hud tabular-nums" aria-live="polite">
                    {Math.round(hudZoom.zoom * 100)}%
                  </span>
                )}
                <div
                  ref={avatarStageRef}
                  className={`ogd-avatar-studio-circle ${
                    draft.avatarUrl ? "is-draggable" : ""
                  } ${draggingSlot === "avatar" ? "is-dragging" : ""}`}
                  style={{
                    background: draft.avatarUrl ? "var(--otk-bg-elevated, #0f152a)" : userColor,
                  }}
                  onPointerDown={(e) => handleStartDrag("avatar", Boolean(draft.avatarUrl), e)}
                  onPointerMove={handleMoveDrag}
                  onPointerUp={handleEndDrag}
                  onPointerCancel={handleEndDrag}
                >
                  {draft.avatarUrl ? (
                    <img
                      src={draft.avatarUrl}
                      alt={userName}
                      draggable={false}
                      style={getMediaCropStyle(avatarFocal)}
                    />
                  ) : (
                    <span>{userInitial}</span>
                  )}
                </div>
                <strong className="ogd-avatar-studio-name">{userName}</strong>
                <span className="ogd-avatar-studio-sub">
                  {draft.avatarUrl ? ms.pinchHint : ms.avatarHint}
                </span>

                {draft.avatarUrl && !isDefaultMediaFocal(avatarFocal) && (
                  <button
                    type="button"
                    className="ogd-studio-recenter-float"
                    onClick={() =>
                      setDraft((prev) => patchSlotFocal(prev, "avatar", DEFAULT_MEDIA_FOCAL))
                    }
                    aria-label={ms.recenterAria}
                    title={ms.recenterAria}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>{ms.recenterLabel}</span>
                  </button>
                )}
              </div>

              <div className="ogd-fb-sheet-actions">
                <button
                  type="button"
                  className="ogd-fb-sheet-row"
                  disabled={busySlot === "avatar"}
                  onClick={() => avatarInputRef.current?.click()}
                >
                  <span className="ogd-fb-sheet-ico">
                    <Upload size={18} />
                  </span>
                  <span className="ogd-fb-sheet-text">
                    <strong>{busySlot === "avatar" ? ms.uploading : ms.uploadAvatarLabel}</strong>
                    <small>{ms.uploadSubtitle}</small>
                  </span>
                </button>

                <div className="ogd-studio-url-row">
                  <Link2 size={15} className="ogd-studio-url-ico" aria-hidden="true" />
                  <input
                    type="url"
                    dir="ltr"
                    value={avatarUrlInput}
                    onChange={(e) => setAvatarUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyImageUrl("avatar", avatarUrlInput);
                      }
                    }}
                    placeholder={ms.urlPlaceholder}
                    aria-label={ms.avatarUrlAria}
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyImageUrl("avatar", avatarUrlInput)}
                  >
                    {ms.apply}
                  </button>
                </div>

                {draft.avatarUrl && onInspectImage && (
                  <button
                    type="button"
                    className="ogd-fb-sheet-row"
                    onClick={() =>
                      onInspectImage(draft.avatarUrl!, dict.dashboard.profile.avatarLabel)
                    }
                  >
                    <span className="ogd-fb-sheet-ico">
                      <Eye size={18} />
                    </span>
                    <span className="ogd-fb-sheet-text">
                      <strong>{ms.viewFullSize}</strong>
                      <small>{ms.viewFullSizeDesc}</small>
                    </span>
                  </button>
                )}

                {draft.avatarUrl && (
                  <button
                    type="button"
                    className="ogd-fb-sheet-row danger"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        avatarUrl: null,
                        avatarFocal: DEFAULT_MEDIA_FOCAL,
                      }))
                    }
                  >
                    <span className="ogd-fb-sheet-ico">
                      <Trash2 size={18} />
                    </span>
                    <span className="ogd-fb-sheet-text">
                      <strong>{ms.removeAvatar}</strong>
                      <small>{ms.removeAvatarDesc}</small>
                    </span>
                  </button>
                )}
              </div>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  void handlePickFile("avatar", e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>
          ) : (
            <div className="ogd-cover-studio-wrap">
              {/* Live Cover Preview */}
              <div className="ogd-studio-preview" aria-label={ms.coverPreviewAria}>
                <div
                  ref={coverStageRef}
                  className={`ogd-studio-cover-stage ${
                    isDual ? "is-dual" : isAuto ? "is-auto" : "is-single"
                  }`}
                >
                  {isAuto ? (
                    <>
                      <div
                        data-focal-slot="coverPrimary"
                        className={`ogd-studio-cover-pane ogd-auto-layer ${
                          autoSlideIndex === 0 || !draft.coverSecondary ? "visible" : ""
                        } ${draft.coverPrimary ? "is-draggable" : ""} ${
                          draggingSlot === "coverPrimary" ? "is-dragging" : ""
                        }`}
                        onPointerDown={(e) =>
                          handleStartDrag("coverPrimary", Boolean(draft.coverPrimary), e)
                        }
                        onPointerMove={handleMoveDrag}
                        onPointerUp={handleEndDrag}
                        onPointerCancel={handleEndDrag}
                      >
                        {draft.coverPrimary ? (
                          <img
                            src={draft.coverPrimary}
                            alt={ms.slotFirstTitle}
                            className="ogd-studio-cover-img"
                            draggable={false}
                            style={getMediaCropStyle(primaryFocal)}
                          />
                        ) : (
                          <span className="ogd-studio-cover-empty">{ms.coverFirstEmpty}</span>
                        )}
                      </div>
                      <div
                        data-focal-slot="coverSecondary"
                        className={`ogd-studio-cover-pane ogd-studio-cover-pane--secondary ogd-auto-layer ${
                          autoSlideIndex === 1 && draft.coverSecondary ? "visible" : ""
                        } ${draft.coverSecondary ? "is-draggable" : ""} ${
                          draggingSlot === "coverSecondary" ? "is-dragging" : ""
                        }`}
                        onPointerDown={(e) =>
                          handleStartDrag("coverSecondary", Boolean(draft.coverSecondary), e)
                        }
                        onPointerMove={handleMoveDrag}
                        onPointerUp={handleEndDrag}
                        onPointerCancel={handleEndDrag}
                      >
                        {draft.coverSecondary ? (
                          <img
                            src={draft.coverSecondary}
                            alt={ms.slotSecondTitle}
                            className="ogd-studio-cover-img"
                            draggable={false}
                            style={getMediaCropStyle(secondaryFocal)}
                          />
                        ) : (
                          <span className="ogd-studio-cover-empty">{ms.coverSecondEmpty}</span>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        data-focal-slot="coverPrimary"
                        className={`ogd-studio-cover-pane ${
                          draft.coverPrimary ? "is-draggable" : ""
                        } ${draggingSlot === "coverPrimary" ? "is-dragging" : ""}`}
                        onPointerDown={(e) =>
                          handleStartDrag("coverPrimary", Boolean(draft.coverPrimary), e)
                        }
                        onPointerMove={handleMoveDrag}
                        onPointerUp={handleEndDrag}
                        onPointerCancel={handleEndDrag}
                      >
                        {draft.coverPrimary ? (
                          <img
                            src={draft.coverPrimary}
                            alt={ms.slotFirstTitle}
                            className="ogd-studio-cover-img"
                            draggable={false}
                            style={getMediaCropStyle(primaryFocal)}
                          />
                        ) : (
                          <span className="ogd-studio-cover-empty">{ms.coverPrimaryEmpty}</span>
                        )}
                      </div>

                      {isDual && (
                        <>
                          <span className="ogd-studio-cover-divider" aria-hidden="true" />
                          <div
                            data-focal-slot="coverSecondary"
                            className={`ogd-studio-cover-pane ogd-studio-cover-pane--secondary ${
                              draft.coverSecondary ? "is-draggable" : ""
                            } ${draggingSlot === "coverSecondary" ? "is-dragging" : ""}`}
                            onPointerDown={(e) =>
                              handleStartDrag("coverSecondary", Boolean(draft.coverSecondary), e)
                            }
                            onPointerMove={handleMoveDrag}
                            onPointerUp={handleEndDrag}
                            onPointerCancel={handleEndDrag}
                          >
                            {draft.coverSecondary ? (
                              <img
                                src={draft.coverSecondary}
                                alt={ms.slotSecondTitle}
                                className="ogd-studio-cover-img"
                                draggable={false}
                                style={getMediaCropStyle(secondaryFocal)}
                              />
                            ) : (
                              <span className="ogd-studio-cover-empty">
                                {ms.coverSecondaryEmpty}
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>

                {(hudZoom?.slot === "coverPrimary" || hudZoom?.slot === "coverSecondary") && (
                  <span className="ogd-studio-zoom-hud tabular-nums" aria-live="polite">
                    {Math.round(hudZoom.zoom * 100)}%
                  </span>
                )}

                {isAuto && draft.coverPrimary && draft.coverSecondary && (
                  <div className="ogd-studio-target-float">
                    <button
                      type="button"
                      className={`ogd-studio-target-btn ${
                        resolvedCoverTarget === "coverPrimary" ? "active" : ""
                      }`}
                      onClick={() => {
                        setActiveCoverSlot("coverPrimary");
                        setAutoSlideIndex(0);
                      }}
                    >
                      {ms.adjustFirstCover}
                    </button>
                    <button
                      type="button"
                      className={`ogd-studio-target-btn ${
                        resolvedCoverTarget === "coverSecondary" ? "active" : ""
                      }`}
                      onClick={() => {
                        setActiveCoverSlot("coverSecondary");
                        setAutoSlideIndex(1);
                      }}
                    >
                      {ms.adjustSecondCover}
                    </button>
                  </div>
                )}

                {activeCoverHasImage && !isDefaultMediaFocal(activeCoverFocal) && (
                  <button
                    type="button"
                    className="ogd-studio-recenter-float"
                    onClick={() =>
                      setDraft((prev) =>
                        patchSlotFocal(prev, resolvedCoverTarget, DEFAULT_MEDIA_FOCAL),
                      )
                    }
                    aria-label={ms.recenterAria}
                    title={ms.recenterAria}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>{ms.recenterLabel}</span>
                  </button>
                )}
              </div>

              <div className="ogd-studio-mode-section">
                <span className="ogd-studio-label">{ms.coverModeLabel}</span>
                <div
                  className="ogd-studio-mode-segmented"
                  role="group"
                  aria-label={ms.coverModeLabel}
                >
                  <button
                    type="button"
                    className={`ogd-studio-mode-btn ${draft.coverMode === "single" ? "active" : ""}`}
                    aria-pressed={draft.coverMode === "single"}
                    onClick={() => setCoverMode("single")}
                  >
                    <ImageIcon size={14} aria-hidden="true" />
                    <span>{ms.modeSingle}</span>
                  </button>
                  <button
                    type="button"
                    className={`ogd-studio-mode-btn ${draft.coverMode === "dual" ? "active" : ""}`}
                    aria-pressed={draft.coverMode === "dual"}
                    onClick={() => setCoverMode("dual")}
                  >
                    <Columns2 size={14} aria-hidden="true" />
                    <span>{ms.modeDual}</span>
                  </button>
                  <button
                    type="button"
                    className={`ogd-studio-mode-btn ${draft.coverMode === "auto" ? "active" : ""}`}
                    aria-pressed={draft.coverMode === "auto"}
                    onClick={() => setCoverMode("auto")}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    <span>{ms.modeAuto}</span>
                  </button>
                </div>
              </div>

              <div className={`ogd-studio-upload-grid ${needsSecondSlot ? "two-cols" : "one-col"}`}>
                <div className="ogd-studio-slot-card">
                  <span className="ogd-studio-slot-title">{ms.slotFirstTitle}</span>
                  <div className="ogd-studio-slot-actions">
                    <button
                      type="button"
                      className="ogd-studio-action-btn primary"
                      disabled={busySlot === "coverPrimary"}
                      onClick={() => cover1InputRef.current?.click()}
                    >
                      <Upload size={15} />
                      <span>{busySlot === "coverPrimary" ? ms.preparing : ms.chooseImageGif}</span>
                    </button>
                    {draft.coverPrimary && onInspectImage && (
                      <button
                        type="button"
                        className="ogd-studio-action-btn neutral"
                        onClick={() =>
                          onInspectImage(
                            draft.coverPrimary,
                            dict.dashboard.profile.coverPrimaryLabel,
                          )
                        }
                        aria-label={ms.previewCover1Aria}
                        title={ms.viewCoverFullSize}
                      >
                        <Eye size={15} />
                      </button>
                    )}
                    {draft.coverPrimary && (
                      <button
                        type="button"
                        className="ogd-studio-action-btn danger"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            coverPrimary: "",
                            coverPrimaryFocal: DEFAULT_MEDIA_FOCAL,
                          }))
                        }
                        aria-label={ms.deleteCover1Aria}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                  <div className="ogd-studio-url-row">
                    <Link2 size={14} className="ogd-studio-url-ico" aria-hidden="true" />
                    <input
                      type="url"
                      dir="ltr"
                      value={cover1UrlInput}
                      onChange={(e) => setCover1UrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyImageUrl("coverPrimary", cover1UrlInput);
                        }
                      }}
                      placeholder={ms.urlDirectPlaceholder}
                      aria-label={ms.cover1UrlAria}
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyImageUrl("coverPrimary", cover1UrlInput)}
                    >
                      {ms.apply}
                    </button>
                  </div>
                  <input
                    ref={cover1InputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      void handlePickFile("coverPrimary", e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </div>

                {needsSecondSlot && (
                  <div className="ogd-studio-slot-card">
                    <span className="ogd-studio-slot-title">{ms.slotSecondTitle}</span>
                    <div className="ogd-studio-slot-actions">
                      <button
                        type="button"
                        className="ogd-studio-action-btn primary"
                        disabled={busySlot === "coverSecondary"}
                        onClick={() => cover2InputRef.current?.click()}
                      >
                        <Upload size={15} />
                        <span>
                          {busySlot === "coverSecondary" ? ms.preparing : ms.chooseImageGif}
                        </span>
                      </button>
                      {draft.coverSecondary && onInspectImage && (
                        <button
                          type="button"
                          className="ogd-studio-action-btn neutral"
                          onClick={() =>
                            onInspectImage(
                              draft.coverSecondary,
                              dict.dashboard.profile.coverSecondaryLabel,
                            )
                          }
                          aria-label={ms.previewCover2Aria}
                          title={ms.viewCoverFullSize}
                        >
                          <Eye size={15} />
                        </button>
                      )}
                      {draft.coverSecondary && (
                        <button
                          type="button"
                          className="ogd-studio-action-btn danger"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              coverSecondary: "",
                              coverSecondaryFocal: DEFAULT_MEDIA_FOCAL,
                            }))
                          }
                          aria-label={ms.deleteCover2Aria}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                    <div className="ogd-studio-url-row">
                      <Link2 size={14} className="ogd-studio-url-ico" aria-hidden="true" />
                      <input
                        type="url"
                        dir="ltr"
                        value={cover2UrlInput}
                        onChange={(e) => setCover2UrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleApplyImageUrl("coverSecondary", cover2UrlInput);
                          }
                        }}
                        placeholder={ms.urlDirectPlaceholder}
                        aria-label={ms.cover2UrlAria}
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyImageUrl("coverSecondary", cover2UrlInput)}
                      >
                        {ms.apply}
                      </button>
                    </div>
                    <input
                      ref={cover2InputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        void handlePickFile("coverSecondary", e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="ogd-fs-footer">
          <button type="button" className="ogd-studio-btn-cancel" onClick={onClose}>
            {ms.cancel}
          </button>
          <button type="button" className="ogd-studio-btn-save" onClick={handleConfirmSave}>
            <Check size={16} />
            <span>{ms.saveConfirm}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modal, document.body) : null;
}
