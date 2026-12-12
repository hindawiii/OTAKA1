import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Camera,
  Check,
  Columns2,
  Eye,
  Image as ImageIcon,
  Link2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  fileToCompressedDataUrl,
  validateMediaImageUrl,
  type CoverMode,
  type ProfileMediaConfig,
} from "../../lib/profile-customization";

type StudioMode = "avatar" | "cover";

type ProfileMediaModalProps = {
  open: boolean;
  mode: StudioMode;
  media: ProfileMediaConfig;
  userInitial: string;
  userColor: string;
  userName: string;
  onClose: () => void;
  onSave: (next: ProfileMediaConfig) => void;
  onInspectImage?: (src: string) => void;
};

export default function ProfileMediaModal({
  open,
  mode,
  media,
  userInitial,
  userColor,
  userName,
  onClose,
  onSave,
  onInspectImage,
}: ProfileMediaModalProps) {
  const [draft, setDraft] = useState<ProfileMediaConfig>(media);
  const [busySlot, setBusySlot] = useState<"avatar" | "coverPrimary" | "coverSecondary" | null>(
    null,
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [autoSlideIndex, setAutoSlideIndex] = useState<0 | 1>(0);
  const [avatarUrlInput, setAvatarUrlInput] = useState("");
  const [cover1UrlInput, setCover1UrlInput] = useState("");
  const [cover2UrlInput, setCover2UrlInput] = useState("");

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const cover1InputRef = useRef<HTMLInputElement>(null);
  const cover2InputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(media);
    setUploadError(null);
    setAutoSlideIndex(0);
    setAvatarUrlInput("");
    setCover1UrlInput("");
    setCover2UrlInput("");
  }, [open, media, mode]);

  useEffect(() => {
    if (!open || mode !== "cover" || draft.coverMode !== "auto") return;
    if (!draft.coverPrimary && !draft.coverSecondary) return;
    const timer = window.setInterval(() => {
      setAutoSlideIndex((prev) => (prev === 0 ? 1 : 0));
    }, 3200);
    return () => window.clearInterval(timer);
  }, [open, mode, draft.coverMode, draft.coverPrimary, draft.coverSecondary]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handlePickFile = async (
    slot: "avatar" | "coverPrimary" | "coverSecondary",
    file: File | undefined,
  ) => {
    if (!file) return;
    setUploadError(null);
    setBusySlot(slot);
    try {
      const dataUrl = await fileToCompressedDataUrl(file, slot === "avatar" ? 640 : 1200);
      setDraft((prev) => {
        if (slot === "avatar") return { ...prev, avatarUrl: dataUrl };
        if (slot === "coverPrimary") return { ...prev, coverPrimary: dataUrl };
        return {
          ...prev,
          coverSecondary: dataUrl,
          coverMode: prev.coverMode === "single" ? "dual" : prev.coverMode,
        };
      });
    } catch (err) {
      if (err instanceof Error && err.message === "ANIMATED_TOO_LARGE") {
        setUploadError(
          "حجم الصورة المتحركة (GIF / WebP) يتجاوز 3.5 ميجابايت — اختر ملفاً أخف أو استخدم رابط GIF مباشر.",
        );
      } else {
        setUploadError("تعذر قراءة الصورة المختارة، جرّب ملفاً آخر.");
      }
    } finally {
      setBusySlot(null);
    }
  };

  const handleApplyImageUrl = (
    slot: "avatar" | "coverPrimary" | "coverSecondary",
    rawUrl: string,
  ) => {
    const valid = validateMediaImageUrl(rawUrl);
    if (!valid) {
      setUploadError("الرجاء إدخال رابط صورة أو GIF صالح يبدأ بـ https://");
      return;
    }
    setUploadError(null);
    setDraft((prev) => {
      if (slot === "avatar") return { ...prev, avatarUrl: valid };
      if (slot === "coverPrimary") return { ...prev, coverPrimary: valid };
      return {
        ...prev,
        coverSecondary: valid,
        coverMode: prev.coverMode === "single" ? "dual" : prev.coverMode,
      };
    });
    if (slot === "avatar") setAvatarUrlInput("");
    if (slot === "coverPrimary") setCover1UrlInput("");
    if (slot === "coverSecondary") setCover2UrlInput("");
  };

  const handleConfirmSave = () => {
    onSave(draft);
    onClose();
  };

  const setCoverMode = (nextMode: CoverMode) => {
    setDraft((prev) => ({ ...prev, coverMode: nextMode }));
  };

  const isDual = draft.coverMode === "dual";
  const isAuto = draft.coverMode === "auto";
  const needsSecondSlot = isDual || isAuto;

  const modal = (
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ogd-studio-title"
      dir="rtl"
    >
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          <Camera size={19} />
          <h3 id="ogd-studio-title">
            {mode === "avatar" ? "الصورة الشخصية" : "صورة الغلاف والنمط"}
          </h3>
        </div>
        <button type="button" className="ogd-fs-close" onClick={onClose} aria-label="إغلاق">
          <X size={19} />
        </button>
      </div>

      <div className="ogd-fs-body">
        {uploadError && <p className="ogd-studio-error">{uploadError}</p>}

        {mode === "avatar" ? (
          <div className="ogd-avatar-studio-wrap">
            <div className="ogd-avatar-studio-preview">
              <div
                className="ogd-avatar-studio-circle"
                style={{
                  background: draft.avatarUrl ? "var(--otk-bg-elevated, #0f152a)" : userColor,
                }}
              >
                {draft.avatarUrl ? (
                  <img src={draft.avatarUrl} alt={userName} />
                ) : (
                  <span>{userInitial}</span>
                )}
              </div>
              <strong className="ogd-avatar-studio-name">{userName}</strong>
              <span className="ogd-avatar-studio-sub">
                تظهر صورتك داخل حلقة التقدم وفي الدردشات وغرف التحدي
              </span>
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
                  <strong>
                    {busySlot === "avatar" ? "جاري تجهيز الصورة..." : "رفع صورة أو GIF من الجهاز"}
                  </strong>
                  <small>يدعم الصور الثابتة والمتحركة (GIF / WebP) حتى 3.5 ميجابايت</small>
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
                  placeholder="https://... رابط GIF أو صورة مباشر"
                  aria-label="إدخال رابط صورة أو GIF شخصي"
                />
                <button type="button" onClick={() => handleApplyImageUrl("avatar", avatarUrlInput)}>
                  تطبيق
                </button>
              </div>

              {draft.avatarUrl && onInspectImage && (
                <button
                  type="button"
                  className="ogd-fb-sheet-row"
                  onClick={() => onInspectImage(draft.avatarUrl!)}
                >
                  <span className="ogd-fb-sheet-ico">
                    <Eye size={18} />
                  </span>
                  <span className="ogd-fb-sheet-text">
                    <strong>عرض الصورة بالحجم الكامل</strong>
                    <small>معاينة صورتك الحالية بملء الشاشة</small>
                  </span>
                </button>
              )}

              {draft.avatarUrl && (
                <button
                  type="button"
                  className="ogd-fb-sheet-row danger"
                  onClick={() => setDraft((p) => ({ ...p, avatarUrl: null }))}
                >
                  <span className="ogd-fb-sheet-ico">
                    <Trash2 size={18} />
                  </span>
                  <span className="ogd-fb-sheet-text">
                    <strong>إزالة الصورة الشخصية</strong>
                    <small>العودة إلى الحرف الأول الرمزي</small>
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
            <div className="ogd-studio-preview" aria-label="معاينة الغلاف">
              <div
                className={`ogd-studio-cover-stage ${
                  isDual ? "is-dual" : isAuto ? "is-auto" : "is-single"
                }`}
              >
                {isAuto ? (
                  <>
                    <div
                      className={`ogd-studio-cover-pane ogd-auto-layer ${
                        autoSlideIndex === 0 ? "visible" : ""
                      }`}
                      style={
                        draft.coverPrimary
                          ? { backgroundImage: `url(${draft.coverPrimary})` }
                          : undefined
                      }
                    >
                      {!draft.coverPrimary && (
                        <span className="ogd-studio-cover-empty">الغلاف الأول</span>
                      )}
                    </div>
                    <div
                      className={`ogd-studio-cover-pane ogd-studio-cover-pane--secondary ogd-auto-layer ${
                        autoSlideIndex === 1 ? "visible" : ""
                      }`}
                      style={
                        draft.coverSecondary
                          ? { backgroundImage: `url(${draft.coverSecondary})` }
                          : undefined
                      }
                    >
                      {!draft.coverSecondary && (
                        <span className="ogd-studio-cover-empty">الغلاف الثاني</span>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      className="ogd-studio-cover-pane"
                      style={
                        draft.coverPrimary
                          ? { backgroundImage: `url(${draft.coverPrimary})` }
                          : undefined
                      }
                    >
                      {!draft.coverPrimary && (
                        <span className="ogd-studio-cover-empty">الغلاف الأساسي</span>
                      )}
                    </div>

                    {isDual && (
                      <>
                        <span className="ogd-studio-cover-divider" aria-hidden="true" />
                        <div
                          className="ogd-studio-cover-pane ogd-studio-cover-pane--secondary"
                          style={
                            draft.coverSecondary
                              ? { backgroundImage: `url(${draft.coverSecondary})` }
                              : undefined
                          }
                        >
                          {!draft.coverSecondary && (
                            <span className="ogd-studio-cover-empty">الغلاف الثانوي</span>
                          )}
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="ogd-studio-mode-section">
              <span className="ogd-studio-label">طريقة عرض الغلاف</span>
              <div className="ogd-studio-mode-grid">
                <button
                  type="button"
                  className={`ogd-studio-mode-btn ${draft.coverMode === "single" ? "active" : ""}`}
                  onClick={() => setCoverMode("single")}
                >
                  <ImageIcon size={15} />
                  <span>صورة واحدة</span>
                </button>
                <button
                  type="button"
                  className={`ogd-studio-mode-btn ${draft.coverMode === "dual" ? "active" : ""}`}
                  onClick={() => setCoverMode("dual")}
                >
                  <Columns2 size={15} />
                  <span>مزدوج متجاور</span>
                </button>
                <button
                  type="button"
                  className={`ogd-studio-mode-btn ${draft.coverMode === "auto" ? "active" : ""}`}
                  onClick={() => setCoverMode("auto")}
                >
                  <RefreshCw size={15} />
                  <span>تبديل تلقائي</span>
                </button>
              </div>
            </div>

            <div className={`ogd-studio-upload-grid ${needsSecondSlot ? "two-cols" : "one-col"}`}>
              <div className="ogd-studio-slot-card">
                <span className="ogd-studio-slot-title">الصورة الأولى (الأساسية)</span>
                <div className="ogd-studio-slot-actions">
                  <button
                    type="button"
                    className="ogd-studio-action-btn primary"
                    disabled={busySlot === "coverPrimary"}
                    onClick={() => cover1InputRef.current?.click()}
                  >
                    <Upload size={15} />
                    <span>
                      {busySlot === "coverPrimary" ? "جاري التجهيز..." : "اختيار صورة / GIF"}
                    </span>
                  </button>
                  {draft.coverPrimary && (
                    <button
                      type="button"
                      className="ogd-studio-action-btn danger"
                      onClick={() => setDraft((p) => ({ ...p, coverPrimary: "" }))}
                      aria-label="حذف الغلاف الأول"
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
                    placeholder="https://... رابط GIF مباشر"
                    aria-label="رابط الغلاف الأساسي"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyImageUrl("coverPrimary", cover1UrlInput)}
                  >
                    تطبيق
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
                  <span className="ogd-studio-slot-title">الصورة الثانية (المكملة)</span>
                  <div className="ogd-studio-slot-actions">
                    <button
                      type="button"
                      className="ogd-studio-action-btn primary"
                      disabled={busySlot === "coverSecondary"}
                      onClick={() => cover2InputRef.current?.click()}
                    >
                      <Upload size={15} />
                      <span>
                        {busySlot === "coverSecondary" ? "جاري التجهيز..." : "اختيار صورة / GIF"}
                      </span>
                    </button>
                    {draft.coverSecondary && (
                      <button
                        type="button"
                        className="ogd-studio-action-btn danger"
                        onClick={() => setDraft((p) => ({ ...p, coverSecondary: "" }))}
                        aria-label="حذف الغلاف الثاني"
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
                      placeholder="https://... رابط GIF مباشر"
                      aria-label="رابط الغلاف الثانوي"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyImageUrl("coverSecondary", cover2UrlInput)}
                    >
                      تطبيق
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
          إلغاء
        </button>
        <button type="button" className="ogd-studio-btn-save" onClick={handleConfirmSave}>
          <Check size={16} />
          <span>حفظ واعتماد</span>
        </button>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modal, document.body) : null;
}
