import { useEffect, useRef, useState } from "react";
import { CameraOff, ClipboardPaste, ImageUp, Loader2, RefreshCw, X } from "lucide-react";
import { isValidDropCode, normalizeDropCode } from "@/lib/otaka-drop";
import { useI18n } from "@/lib/i18n";

type DropQrScannerProps = {
  open: boolean;
  onClose: () => void;
  onCodeDetected: (code: string) => void;
  onRequestPaste?: () => void;
};

type NativeBarcodeResult = { rawValue?: string };
type NativeBarcodeDetector = {
  detect: (source: HTMLVideoElement | HTMLCanvasElement) => Promise<NativeBarcodeResult[]>;
};
type NativeBarcodeDetectorCtor = new (opts: { formats: string[] }) => NativeBarcodeDetector;

function extractDropCodeFromQr(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const param = parsed.searchParams.get("drop");
    if (param) {
      const cleanParam = normalizeDropCode(param);
      if (isValidDropCode(cleanParam)) return cleanParam;
    }
  } catch {
    /* Not a URL — fall through to plain 6-digit pairing code check */
  }
  const direct = normalizeDropCode(trimmed);
  return isValidDropCode(direct) ? direct : null;
}

async function decodeQrFromImageFile(file: File): Promise<string | null> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("image_load_failed"));
      el.src = objectUrl;
    });

    const maxSide = 960;
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight, 1));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);

    // Prefer native BarcodeDetector when available; fall back cleanly to jsqr.
    const DetectorCtor = (window as Window & { BarcodeDetector?: NativeBarcodeDetectorCtor })
      .BarcodeDetector;
    if (typeof DetectorCtor === "function") {
      try {
        const detector = new DetectorCtor({ formats: ["qr_code"] });
        const hits = await detector.detect(canvas);
        const raw = hits[0]?.rawValue;
        if (raw) return extractDropCodeFromQr(raw);
      } catch {
        /* Fall through to jsqr below */
      }
    }

    const mod = await import("jsqr");
    const imgData = ctx.getImageData(0, 0, w, h);
    const decoded = mod.default(imgData.data, w, h, { inversionAttempts: "attemptBoth" });
    return decoded?.data ? extractDropCodeFromQr(decoded.data) : null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function DropQrScanner({
  open,
  onClose,
  onCodeDetected,
  onRequestPaste,
}: DropQrScannerProps) {
  const { dict } = useI18n();
  const d = dict.dashboard.drop;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<"starting" | "scanning" | "denied" | "unsupported">(
    "starting",
  );
  const [retryTick, setRetryTick] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let stream: MediaStream | null = null;
    let timerId: number | null = null;
    let noticeTimer: number | null = null;

    setNotice(null);

    const stopAll = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      if (noticeTimer !== null) {
        window.clearTimeout(noticeTimer);
        noticeTimer = null;
      }
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        stream = null;
      }
    };

    const showTransientNotice = (msg: string) => {
      setNotice(msg);
      if (noticeTimer !== null) window.clearTimeout(noticeTimer);
      noticeTimer = window.setTimeout(() => setNotice(null), 2400);
    };

    const startScanner = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        setStatus("unsupported");
        return;
      }

      setStatus("starting");
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
      } catch {
        if (!cancelled) setStatus("denied");
        return;
      }

      if (cancelled) {
        stopAll();
        return;
      }

      const video = videoRef.current;
      if (!video) {
        stopAll();
        return;
      }
      video.srcObject = stream;
      try {
        await video.play();
      } catch {
        /* ignore autoplay interruption during rapid close */
      }

      if (cancelled) {
        stopAll();
        return;
      }
      setStatus("scanning");

      // Prefer zero-overhead native BarcodeDetector; lazy-load jsqr only on browsers lacking it (e.g. iOS Safari / Firefox).
      const DetectorCtor = (
        window as Window & {
          BarcodeDetector?: NativeBarcodeDetectorCtor;
        }
      ).BarcodeDetector;

      let detector: NativeBarcodeDetector | null = null;
      if (typeof DetectorCtor === "function") {
        try {
          detector = new DetectorCtor({ formats: ["qr_code"] });
        } catch {
          detector = null;
        }
      }

      let jsQrFn:
        | ((
            data: Uint8ClampedArray,
            width: number,
            height: number,
            options?: { inversionAttempts?: "dontInvert" | "onlyInvert" | "attemptBoth" },
          ) => { data: string } | null)
        | null = null;

      if (!detector) {
        try {
          const mod = await import("jsqr");
          jsQrFn = mod.default;
        } catch {
          if (!cancelled) setStatus("unsupported");
          stopAll();
          return;
        }
      }

      if (cancelled) {
        stopAll();
        return;
      }

      let busy = false;
      timerId = window.setInterval(() => {
        if (cancelled || busy || !video || video.readyState < 2) return;
        busy = true;

        void (async () => {
          try {
            let rawText: string | null = null;
            if (detector) {
              const hits = await detector.detect(video);
              rawText = hits[0]?.rawValue ?? null;
            } else if (jsQrFn) {
              const canvas = canvasRef.current;
              if (!canvas) return;
              const maxSide = 480;
              const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight, 1));
              const w = Math.max(1, Math.round(video.videoWidth * scale));
              const h = Math.max(1, Math.round(video.videoHeight * scale));
              if (canvas.width !== w) canvas.width = w;
              if (canvas.height !== h) canvas.height = h;
              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              if (!ctx) return;
              ctx.drawImage(video, 0, 0, w, h);
              const imgData = ctx.getImageData(0, 0, w, h);
              const decoded = jsQrFn(imgData.data, w, h, { inversionAttempts: "dontInvert" });
              rawText = decoded?.data ?? null;
            }

            if (rawText && !cancelled) {
              const validCode = extractDropCodeFromQr(rawText);
              if (validCode) {
                if (typeof navigator !== "undefined" && "vibrate" in navigator) {
                  navigator.vibrate(20);
                }
                stopAll();
                onCodeDetected(validCode);
              } else {
                showTransientNotice(d.scanQrInvalid);
              }
            }
          } catch {
            /* ignore transient single-frame decode failures */
          } finally {
            busy = false;
          }
        })();
      }, 190);
    };

    void startScanner();

    return () => {
      cancelled = true;
      stopAll();
    };
  }, [d.scanQrInvalid, onCodeDetected, open, retryTick]);

  const handleImagePick = async (file: File | undefined) => {
    if (!file) return;
    setNotice(null);
    try {
      const validCode = await decodeQrFromImageFile(file);
      if (validCode) {
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate(20);
        }
        onCodeDetected(validCode);
      } else {
        setNotice(d.scanQrImageNoCode);
      }
    } catch {
      setNotice(d.scanQrImageNoCode);
    }
  };

  if (!open) return null;

  return (
    <div
      className="otk-drop-scanner-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={d.scanQrTitle}
    >
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.target.value = "";
          void handleImagePick(picked);
        }}
      />

      <div className="otk-drop-scanner-head">
        <h4>{d.scanQrTitle}</h4>
        <button
          type="button"
          className="otk-drop-icon-btn"
          onClick={onClose}
          aria-label={d.scanQrCloseAria}
        >
          <X size={18} />
        </button>
      </div>

      <div className="otk-drop-scanner-stage">
        {status === "denied" || status === "unsupported" ? (
          <div className="otk-drop-scanner-fallback">
            <span className="otk-drop-scanner-fallback-ico" aria-hidden="true">
              <CameraOff size={26} />
            </span>
            <p>{status === "denied" ? d.scanQrPermissionDenied : d.scanQrUnsupported}</p>
            <div className="otk-drop-scanner-actions">
              <button
                type="button"
                className="otk-drop-paste-ghost is-primary-soft"
                onClick={() => imageInputRef.current?.click()}
              >
                <ImageUp size={15} />
                <span>{d.scanQrFromImage}</span>
              </button>
              {status === "denied" && (
                <button
                  type="button"
                  className="otk-drop-paste-ghost"
                  onClick={() => setRetryTick((t) => t + 1)}
                >
                  <RefreshCw size={15} />
                  <span>{d.scanQrRetryCamera}</span>
                </button>
              )}
              {onRequestPaste && (
                <button
                  type="button"
                  className="otk-drop-paste-ghost"
                  onClick={() => {
                    onClose();
                    onRequestPaste();
                  }}
                >
                  <ClipboardPaste size={15} />
                  <span>{d.pasteCode}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="otk-drop-scanner-frame">
              <video ref={videoRef} className="otk-drop-scanner-video" playsInline muted />
              <canvas ref={canvasRef} hidden />
              <div className="otk-drop-scanner-reticle" aria-hidden="true">
                <span className="otk-drop-corner is-tl" />
                <span className="otk-drop-corner is-tr" />
                <span className="otk-drop-corner is-bl" />
                <span className="otk-drop-corner is-br" />
                {status === "scanning" && <span className="otk-drop-scanline" />}
              </div>
              {status === "starting" && (
                <div className="otk-drop-scanner-loading">
                  <Loader2 size={22} className="otk-drop-spin" />
                </div>
              )}
            </div>

            <button
              type="button"
              className="otk-drop-paste-ghost"
              onClick={() => imageInputRef.current?.click()}
            >
              <ImageUp size={15} />
              <span>{d.scanQrFromImage}</span>
            </button>
          </>
        )}

        <p className={`otk-drop-scanner-hint ${notice ? "is-warn" : ""}`}>
          {notice || (status === "scanning" || status === "starting" ? d.scanQrHint : "")}
        </p>
      </div>
    </div>
  );
}
