import { useEffect, useState } from "react";
import {
  BookmarkPlus,
  Circle,
  ImagePlus,
  Loader2,
  Scissors,
  Send,
  Square,
  Sticker,
  X,
} from "lucide-react";
import {
  renderStickerWebP,
  saveSticker,
  type ChatSticker,
  type StickerShape,
} from "@/lib/chat-stickers";
import { useI18n } from "@/lib/i18n";

export function ChatStickerCreatorModal({
  sourceDataUrl,
  onClose,
  onChangePhoto,
  onSavedOnly,
  onSaveAndSend,
}: {
  sourceDataUrl: string;
  onClose: () => void;
  onChangePhoto: () => void;
  onSavedOnly: (sticker: ChatSticker) => void;
  onSaveAndSend: (sticker: ChatSticker) => void;
}) {
  const { dict } = useI18n();
  const conv = dict.chat.conversation;

  const [shape, setShape] = useState<StickerShape>("cutout");
  const [hasBorder, setHasBorder] = useState(true);
  const [captionText, setCaptionText] = useState("");
  const [previewDataUrl, setPreviewDataUrl] = useState<string>("");
  const [rendering, setRendering] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    setRendering(true);
    const timer = window.setTimeout(() => {
      void renderStickerWebP({
        sourceDataUrl,
        shape,
        hasBorder,
        captionText,
      })
        .then((res) => {
          if (!alive) return;
          setPreviewDataUrl(res.dataUrl);
          setRendering(false);
        })
        .catch(() => {
          if (!alive) return;
          setPreviewDataUrl(sourceDataUrl);
          setRendering(false);
        });
    }, 80);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [captionText, hasBorder, shape, sourceDataUrl]);

  const buildStickerRecord = async (): Promise<ChatSticker> => {
    const rendered = await renderStickerWebP({
      sourceDataUrl,
      shape,
      hasBorder,
      captionText,
    });
    const record: ChatSticker = {
      id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dataUrl: rendered.dataUrl,
      width: rendered.width,
      height: rendered.height,
      shape,
      hasBorder,
      captionText: captionText.trim() || undefined,
      createdAt: Date.now(),
    };
    await saveSticker(record);
    return record;
  };

  const handleSave = async (sendAfter: boolean) => {
    if (saving) return;
    setSaving(true);
    try {
      const record = await buildStickerRecord();
      if (sendAfter) {
        onSaveAndSend(record);
      } else {
        onSavedOnly(record);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ogc-confirm-backdrop" onClick={onClose}>
      <div
        className="ogc-forward-modal ogc-sticker-studio-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={conv.stickerCreatorTitle}
      >
        <div className="ogc-forward-head">
          <div className="ogc-media-head-title">
            <Sticker size={17} className="ogc-sticker-head-ico" aria-hidden="true" />
            <span>{conv.stickerCreatorTitle}</span>
            <span className="ogc-media-meta-badge" dir="ltr">
              512×512 WebP
            </span>
          </div>
          <button type="button" onClick={onClose} aria-label={conv.closeAria}>
            <X size={18} />
          </button>
        </div>

        <div className="ogc-sticker-stage">
          {previewDataUrl ? (
            <img
              src={previewDataUrl}
              alt={captionText.trim() || conv.stickerAlt}
              className="ogc-sticker-stage-img"
              draggable={false}
            />
          ) : (
            <div className="ogc-sticker-stage-loader" role="status">
              <Loader2 size={24} className="ogc-spin" />
            </div>
          )}

          {rendering && previewDataUrl && (
            <span className="ogc-sticker-rendering-pill" aria-hidden="true">
              <Loader2 size={14} className="ogc-spin" />
            </span>
          )}

          <button
            type="button"
            className="ogc-sticker-reupload-btn"
            onClick={onChangePhoto}
            aria-label={conv.attachPhoto}
            title={conv.attachPhoto}
          >
            <ImagePlus size={16} />
          </button>
        </div>

        <div className="ogc-sticker-shape-row" role="group" aria-label={conv.stickerCreatorTitle}>
          <button
            type="button"
            className={`ogc-sticker-chip ${shape === "cutout" ? "active" : ""}`}
            onClick={() => setShape("cutout")}
          >
            <Scissors size={15} />
            <span>{conv.stickerShapeCutout}</span>
          </button>
          <button
            type="button"
            className={`ogc-sticker-chip ${shape === "squircle" ? "active" : ""}`}
            onClick={() => setShape("squircle")}
          >
            <Square size={15} />
            <span>{conv.stickerShapeSquircle}</span>
          </button>
          <button
            type="button"
            className={`ogc-sticker-chip ${shape === "circle" ? "active" : ""}`}
            onClick={() => setShape("circle")}
          >
            <Circle size={15} />
            <span>{conv.stickerShapeCircle}</span>
          </button>
        </div>

        <div className="ogc-sticker-customize-row">
          <input
            type="text"
            className="ogc-media-caption-input ogc-sticker-caption-input"
            value={captionText}
            onChange={(e) => setCaptionText(e.target.value.slice(0, 24))}
            placeholder={conv.stickerCaptionPlaceholder}
            maxLength={24}
            dir="auto"
          />
          <button
            type="button"
            className={`ogc-sticker-border-btn ${hasBorder ? "active" : ""}`}
            onClick={() => setHasBorder((v) => !v)}
            aria-pressed={hasBorder}
          >
            <span className="ogc-sticker-border-dot" aria-hidden="true" />
            <span>{conv.stickerWhiteBorder}</span>
          </button>
        </div>

        <div className="ogc-sticker-actions">
          <button
            type="button"
            className="ogc-sticker-save-btn"
            disabled={saving}
            onClick={() => void handleSave(false)}
          >
            <BookmarkPlus size={16} />
            <span>{conv.saveStickerOnly}</span>
          </button>
          <button
            type="button"
            className="ogc-sticker-send-btn"
            disabled={saving}
            onClick={() => void handleSave(true)}
          >
            {saving ? <Loader2 size={16} className="ogc-spin" /> : <Send size={16} />}
            <span>{conv.saveAndSendSticker}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
