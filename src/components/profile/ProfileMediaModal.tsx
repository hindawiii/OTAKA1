import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import {
  Camera,
  Check,
  Columns2,
  Eye,
  Image as ImageIcon,
  Link2,
  Move,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from "lucide-react";
import {
  DEFAULT_MEDIA_FOCAL,
  fileToCompressedDataUrl,
  getMediaCropStyle,
  isDefaultMediaFocal,
  normalizeMediaFocal,
  validateMediaImageUrl,
  type CoverMode,
  type MediaFocalCrop,
  type ProfileMediaConfig,
} from "../../lib/profile-customization";
import { useI18n } from "../../lib/i18n";

type StudioMode = "avatar" | "cover";
type FocalSlot = "avatar" | "coverPrimary" | "coverSecondary";

type DragState = {
  pointerId: number;
  slot: FocalSlot;
  startX: number;
  startY: number;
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
  const [avatarUrlInput, setAvatarUrlInput] = useState("");
  const [cover1UrlInput, setCover1UrlInput] = useState("");
  const [cover2UrlInput, setCover2UrlInput] = useState("");

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const cover1InputRef = useRef<HTMLInputElement>(null);
  const cover2InputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const initSessionRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) {
      initSessionRef.current = null;
      dragRef.current = null;
      setDraggingSlot(null);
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
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    if (slot === "coverPrimary" || slot === "coverSecondary") {
      setActiveCoverSlot(slot);
    }
    dragRef.current = {
      pointerId: e.pointerId,
      slot,
      startX: e.clientX,
      startY: e.clientY,
      width: Math.max(1, rect.width),
      height: Math.max(1, rect.height),
      startFocal: readSlotFocal(draft, slot),
    };
    setDraggingSlot(slot);
  };

  const handleMoveDrag = (e: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const scaleFactor = Math.max(1, drag.startFocal.zoom);
    const nextFocal = normalizeMediaFocal({
      x: drag.startFocal.x - (dx / drag.width) * (100 / scaleFactor),
      y: drag.startFocal.y - (dy / drag.height) * (100 / scaleFactor),
      zoom: drag.startFocal.zoom,
    });
    setDraft((prev) => patchSlotFocal(prev, drag.slot, nextFocal));
  };

  const handleEndDrag = (e: ReactPointerEvent<HTMLElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    setDraggingSlot(null);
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

  const isDual = draft.coverMode === "dual";
  const isAuto = draft.coverMode === "auto";
  const needsSecondSlot = isDual || isAuto;

  const avatarFocal = readSlotFocal(draft, "avatar");
  const primaryFocal = readSlotFocal(draft, "coverPrimary");
  const secondaryFocal = readSlotFocal(draft, "coverSecondary");

  const resolvedCoverTarget: "coverPrimary" | "coverSecondary" =
    needsSecondSlot && activeCoverSlot === "coverSecondary" && draft.coverSecondary
      ? "coverSecondary"
      : draft.coverPrimary
        ? "coverPrimary"
        : draft.coverSecondary && needsSecondSlot
          ? "coverSecondary"
          : "coverPrimary";

  const activeCoverHasImage =
    resolvedCoverTarget === "coverSecondary"
      ? Boolean(draft.coverSecondary)
      : Boolean(draft.coverPrimary);
  const activeCoverFocal = resolvedCoverTarget === "coverSecondary" ? secondaryFocal : primaryFocal;

  const modal = (
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ogd-studio-title"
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
              <div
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
              <span className="ogd-avatar-studio-sub">{ms.avatarHint}</span>

              {draft.avatarUrl && (
                <div className="ogd-studio-crop-bar">
                  <div className="ogd-studio-crop-hint">
                    <Move size={13} aria-hidden="true" />
                    <span>{ms.adjustPositionHint}</span>
                  </div>
                  <div className="ogd-studio-zoom-row">
                    <ZoomIn size={15} className="ogd-studio-zoom-ico" aria-hidden="true" />
                    <input
                      type="range"
                      min={1}
                      max={2.2}
                      step={0.05}
                      value={avatarFocal.zoom}
                      aria-label={ms.zoomLabel}
                      onChange={(e) =>
                        setDraft((prev) =>
                          patchSlotFocal(prev, "avatar", {
                            ...avatarFocal,
                            zoom: Number(e.target.value),
                          }),
                        )
                      }
                    />
                    <span className="ogd-studio-zoom-pct tabular-nums">
                      {Math.round(avatarFocal.zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      className="ogd-studio-reset-btn"
                      disabled={isDefaultMediaFocal(avatarFocal)}
                      onClick={() =>
                        setDraft((prev) => patchSlotFocal(prev, "avatar", DEFAULT_MEDIA_FOCAL))
                      }
                      title={ms.resetPosition}
                    >
                      <RotateCcw size={13} />
                      <span>{ms.resetPosition}</span>
                    </button>
                  </div>
                </div>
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
                <button type="button" onClick={() => handleApplyImageUrl("avatar", avatarUrlInput)}>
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
                className={`ogd-studio-cover-stage ${
                  isDual ? "is-dual" : isAuto ? "is-auto" : "is-single"
                }`}
              >
                {isAuto ? (
                  <>
                    <div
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
                            <span className="ogd-studio-cover-empty">{ms.coverSecondaryEmpty}</span>
                          )}
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>

              {(draft.coverPrimary || (needsSecondSlot && draft.coverSecondary)) && (
                <div className="ogd-studio-crop-bar ogd-studio-crop-bar--cover">
                  <div className="ogd-studio-crop-head">
                    <div className="ogd-studio-crop-hint">
                      <Move size={13} aria-hidden="true" />
                      <span>{ms.adjustPositionHint}</span>
                    </div>

                    {needsSecondSlot && draft.coverPrimary && draft.coverSecondary && (
                      <div className="ogd-studio-target-switch">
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
                  </div>

                  {activeCoverHasImage && (
                    <div className="ogd-studio-zoom-row">
                      <ZoomIn size={15} className="ogd-studio-zoom-ico" aria-hidden="true" />
                      <input
                        type="range"
                        min={1}
                        max={2.2}
                        step={0.05}
                        value={activeCoverFocal.zoom}
                        aria-label={ms.zoomLabel}
                        onChange={(e) =>
                          setDraft((prev) =>
                            patchSlotFocal(prev, resolvedCoverTarget, {
                              ...activeCoverFocal,
                              zoom: Number(e.target.value),
                            }),
                          )
                        }
                      />
                      <span className="ogd-studio-zoom-pct tabular-nums">
                        {Math.round(activeCoverFocal.zoom * 100)}%
                      </span>
                      <button
                        type="button"
                        className="ogd-studio-reset-btn"
                        disabled={isDefaultMediaFocal(activeCoverFocal)}
                        onClick={() =>
                          setDraft((prev) =>
                            patchSlotFocal(prev, resolvedCoverTarget, DEFAULT_MEDIA_FOCAL),
                          )
                        }
                        title={ms.resetPosition}
                      >
                        <RotateCcw size={13} />
                        <span>{ms.resetPosition}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="ogd-studio-mode-section">
              <span className="ogd-studio-label">{ms.coverModeLabel}</span>
              <div className="ogd-studio-mode-grid">
                <button
                  type="button"
                  className={`ogd-studio-mode-btn ${draft.coverMode === "single" ? "active" : ""}`}
                  onClick={() => setCoverMode("single")}
                >
                  <ImageIcon size={15} />
                  <span>{ms.modeSingle}</span>
                </button>
                <button
                  type="button"
                  className={`ogd-studio-mode-btn ${draft.coverMode === "dual" ? "active" : ""}`}
                  onClick={() => setCoverMode("dual")}
                >
                  <Columns2 size={15} />
                  <span>{ms.modeDual}</span>
                </button>
                <button
                  type="button"
                  className={`ogd-studio-mode-btn ${draft.coverMode === "auto" ? "active" : ""}`}
                  onClick={() => setCoverMode("auto")}
                >
                  <RefreshCw size={15} />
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
                        onInspectImage(draft.coverPrimary, dict.dashboard.profile.coverPrimaryLabel)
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
  );

  return typeof document !== "undefined" ? createPortal(modal, document.body) : null;
}
