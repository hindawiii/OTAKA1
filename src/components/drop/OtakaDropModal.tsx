import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Copy,
  Download,
  File as FileIcon,
  FileText,
  Film,
  HelpCircle,
  Image as ImageIcon,
  Link2,
  Loader2,
  Minimize2,
  Plus,
  QrCode,
  Radio,
  RefreshCw,
  Send,
  Share2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import DropQrScanner from "./DropQrScanner";
import {
  DROP_CODE_LENGTH,
  OtakaDropSession,
  buildDropShareUrl,
  formatDropBytes,
  generateDropCode,
  getEffectiveMaxFileBytes,
  isOpfsSupported,
  isValidDropCode,
  normalizeDropCode,
  requestScreenWakeLock,
  shareFilesViaSystem,
  shareLinkViaSystem,
  triggerBlobDownload,
  type DropErrorCode,
  type DropProgress,
  type DropReceivedFile,
  type DropSessionState,
} from "@/lib/otaka-drop";
import { interpolate, useI18n } from "@/lib/i18n";
import "./otaka-drop.css";

const EMPTY_FILES: File[] = [];
const OTP_FIRST_HALF = [0, 1, 2];
const OTP_SECOND_HALF = [3, 4, 5];

const ORB_POS_KEY = "otaka:drop:orb-pos";
const ORB_SIZE = 46;
const ORB_EDGE_MARGIN = 12;
const ORB_TOP_SAFE = 68;
const ORB_BOTTOM_SAFE = 88;
const ORB_DISMISS_REVEAL_PX = 20;
const ORB_DISMISS_RADIUS = 54;
const ORB_FLICK_VELOCITY = 0.35;
const ORB_RING_RADIUS = 21.5;
const ORB_RING_CIRCUMFERENCE = 2 * Math.PI * ORB_RING_RADIUS;

type OrbSavedPos = { side: "left" | "right"; yRatio: number };
type OrbDragState = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  lastX: number;
  lastTime: number;
  vx: number;
  moved: number;
  shownDismiss: boolean;
  armedDismiss: boolean;
};

function readSavedOrbPos(): OrbSavedPos {
  if (typeof window === "undefined") return { side: "right", yRatio: 0.78 };
  try {
    const raw = window.localStorage.getItem(ORB_POS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<OrbSavedPos>;
      const side = parsed.side === "left" ? "left" : "right";
      const yRatio =
        typeof parsed.yRatio === "number" && Number.isFinite(parsed.yRatio)
          ? Math.max(0, Math.min(1, parsed.yRatio))
          : 0.78;
      return { side, yRatio };
    }
  } catch {
    /* ignore storage restrictions */
  }
  return { side: "right", yRatio: 0.78 };
}

function saveOrbPos(pos: OrbSavedPos) {
  try {
    window.localStorage.setItem(ORB_POS_KEY, JSON.stringify(pos));
  } catch {
    /* ignore storage restrictions */
  }
}

function getOrbBounds() {
  const vw = typeof window !== "undefined" ? window.innerWidth : 390;
  const vh = typeof window !== "undefined" ? window.innerHeight : 780;
  const minX = ORB_EDGE_MARGIN;
  const maxX = Math.max(ORB_EDGE_MARGIN, vw - ORB_SIZE - ORB_EDGE_MARGIN);
  const minY = ORB_TOP_SAFE;
  const maxY = Math.max(ORB_TOP_SAFE, vh - ORB_SIZE - ORB_BOTTOM_SAFE);
  return { vw, vh, minX, maxX, minY, maxY };
}

function computeSnappedCoords(saved: OrbSavedPos) {
  const { minX, maxX, minY, maxY } = getOrbBounds();
  return {
    x: saved.side === "left" ? minX : maxX,
    y: Math.round(minY + (maxY - minY) * saved.yRatio),
  };
}

type SessionHistoryItem = {
  id: string;
  direction: "sent" | "received";
  count: number;
  bytes: number;
  ts: number;
};

type OtakaDropModalProps = {
  open: boolean;
  onClose: () => void;
  initialMode?: "send" | "receive";
  initialCode?: string;
  initialFiles?: File[];
};

function formatPairingCode(raw: string): string {
  if (raw.length !== 6) return raw;
  return `${raw.slice(0, 3)} · ${raw.slice(3)}`;
}

function getFileIcon(mime: string) {
  if (mime.startsWith("image/")) return ImageIcon;
  if (mime.startsWith("video/")) return Film;
  if (mime === "application/pdf" || mime.startsWith("text/")) return FileText;
  return FileIcon;
}

export default function OtakaDropModal({
  open,
  onClose,
  initialMode = "send",
  initialCode = "",
  initialFiles = EMPTY_FILES,
}: OtakaDropModalProps) {
  const { dict } = useI18n();
  const d = dict.dashboard.drop;

  const [mode, setMode] = useState<"send" | "receive">(initialMode);
  const [files, setFiles] = useState<File[]>(initialFiles);
  const [code, setCode] = useState<string>("");
  const [otpDigits, setOtpDigits] = useState<string[]>(() => {
    const clean = normalizeDropCode(initialCode);
    return Array.from({ length: DROP_CODE_LENGTH }, (_, i) => clean[i] ?? "");
  });
  const [qrUrl, setQrUrl] = useState<string>("");
  const [sessionState, setSessionState] = useState<DropSessionState>("idle");
  const [errorCode, setErrorCode] = useState<DropErrorCode | null>(null);
  const [progress, setProgress] = useState<DropProgress | null>(null);
  const [speedBps, setSpeedBps] = useState<number>(0);
  const [receivedFiles, setReceivedFiles] = useState<DropReceivedFile[]>([]);
  const [history, setHistory] = useState<SessionHistoryItem[]>([]);
  const [copiedWhat, setCopiedWhat] = useState<"code" | "link" | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [filesExpanded, setFilesExpanded] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [opfsEnabled, setOpfsEnabled] = useState(false);
  const [orbPos, setOrbPos] = useState<{ x: number; y: number }>(() =>
    computeSnappedCoords(readSavedOrbPos()),
  );
  const [orbDragging, setOrbDragging] = useState(false);
  const [orbShowDismiss, setOrbShowDismiss] = useState(false);
  const [orbOverDismiss, setOrbOverDismiss] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const orbElRef = useRef<HTMLButtonElement | null>(null);
  const orbCoordsRef = useRef<{ x: number; y: number }>(computeSnappedCoords(readSavedOrbPos()));
  const orbRafRef = useRef<number | null>(null);
  const orbDragRef = useRef<OrbDragState | null>(null);
  const orbSavedRef = useRef<OrbSavedPos>(readSavedOrbPos());
  const sessionRef = useRef<OtakaDropSession | null>(null);
  const wakeLockReleaseRef = useRef<(() => Promise<void>) | null>(null);
  const filesRef = useRef<File[]>(files);
  const wasOpenRef = useRef(false);
  const noticeTimerRef = useRef<number | null>(null);
  const pendingAutoConnectRef = useRef<string | null>(null);
  const transferClockRef = useRef<{ startedAt: number; fileIndex: number } | null>(null);
  filesRef.current = files;

  const inputCode = otpDigits.join("");
  const isBusy =
    sessionState === "waiting" || sessionState === "connecting" || sessionState === "transferring";

  useEffect(() => {
    setOpfsEnabled(isOpfsSupported());
  }, []);

  // Keep the magnetic orb clamped inside safe bounds whenever minimized or viewport resizes.
  useEffect(() => {
    if (!minimized) return;
    const syncBounds = () => {
      const snapped = computeSnappedCoords(orbSavedRef.current);
      orbCoordsRef.current = snapped;
      setOrbPos(snapped);
      if (orbElRef.current) {
        orbElRef.current.style.transform = `translate3d(${snapped.x}px, ${snapped.y}px, 0)`;
      }
    };
    syncBounds();
    window.addEventListener("resize", syncBounds);
    return () => {
      window.removeEventListener("resize", syncBounds);
      if (orbRafRef.current !== null) {
        window.cancelAnimationFrame(orbRafRef.current);
        orbRafRef.current = null;
      }
    };
  }, [minimized]);

  // Generate object URLs for image thumbnails and revoke cleanly on change/unmount.
  const filePreviews = useMemo(() => {
    if (typeof URL === "undefined") return [] as Array<{ file: File; url: string | null }>;
    return files.map((file) => ({
      file,
      url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
    }));
  }, [files]);

  useEffect(() => {
    return () => {
      filePreviews.forEach((entry) => {
        if (entry.url) URL.revokeObjectURL(entry.url);
      });
    };
  }, [filePreviews]);

  const totalSelectedBytes = useMemo(
    () => files.reduce((sum, file) => sum + file.size, 0),
    [files],
  );

  const teardownSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (wakeLockReleaseRef.current) {
      void wakeLockReleaseRef.current();
      wakeLockReleaseRef.current = null;
    }
    transferClockRef.current = null;
    setSpeedBps(0);
  }, []);

  const clearReceivedUrls = useCallback((list: DropReceivedFile[]) => {
    list.forEach((item) => URL.revokeObjectURL(item.url));
  }, []);

  const showNotice = useCallback((msg: string) => {
    setActionNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setActionNotice(null);
      noticeTimerRef.current = null;
    }, 2800);
  }, []);

  const applyOtpCode = useCallback((raw: string) => {
    const clean = normalizeDropCode(raw);
    setOtpDigits(Array.from({ length: DROP_CODE_LENGTH }, (_, i) => clean[i] ?? ""));
    return clean;
  }, []);

  // Initialize ONLY on open transition (false -> true) so switching tabs never snaps back.
  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    const justClosed = !open && wasOpenRef.current;
    wasOpenRef.current = open;

    if (justClosed) {
      teardownSession();
      setSessionState("idle");
      setErrorCode(null);
      setProgress(null);
      setActionNotice(null);
      setFilesExpanded(false);
      setMinimized(false);
      setShowHelp(false);
      setShowScanner(false);
      setDragging(false);
      pendingAutoConnectRef.current = null;
      return;
    }

    if (justOpened) {
      setMinimized(false);
      setShowHelp(false);
      setShowScanner(false);
      setDragging(false);
      setActionNotice(null);
      setFilesExpanded(false);
      const cleanInit = normalizeDropCode(initialCode);
      if (cleanInit) {
        setMode("receive");
        applyOtpCode(cleanInit);
        if (isValidDropCode(cleanInit)) {
          pendingAutoConnectRef.current = cleanInit;
        }
      } else if (initialFiles.length > 0) {
        setMode("send");
        setFiles(initialFiles);
      } else {
        setMode(initialMode);
      }
      setErrorCode(null);
      setProgress(null);
      setSpeedBps(0);
    }
  }, [applyOtpCode, initialCode, initialFiles, initialMode, open, teardownSession]);

  // Auto-dismiss minimized completion bar for senders so no stale bar lingers.
  useEffect(() => {
    if (!open || !minimized || mode !== "send" || sessionState !== "done" || errorCode) return;
    const timer = window.setTimeout(() => {
      onClose();
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [errorCode, minimized, mode, onClose, open, sessionState]);

  // Keep phone screen awake automatically during active transfers / pairing.
  useEffect(() => {
    if (!isBusy) {
      if (wakeLockReleaseRef.current) {
        void wakeLockReleaseRef.current();
        wakeLockReleaseRef.current = null;
      }
      return;
    }
    let cancelled = false;
    void requestScreenWakeLock().then((release) => {
      if (cancelled) {
        void release();
      } else {
        wakeLockReleaseRef.current = release;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isBusy]);

  // Warn before accidental page refresh/close during an active transfer.
  useEffect(() => {
    if (sessionState !== "transferring") return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [sessionState]);

  useEffect(() => {
    return () => {
      teardownSession();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      setReceivedFiles((prev) => {
        clearReceivedUrls(prev);
        return [];
      });
    };
  }, [clearReceivedUrls, teardownSession]);

  useEffect(() => {
    if (!open || minimized) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showScanner) setShowScanner(false);
        else if (showHelp) setShowHelp(false);
        else if (isBusy) setMinimized(true);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isBusy, minimized, onClose, open, showHelp, showScanner]);

  useEffect(() => {
    if (!code) {
      setQrUrl("");
      return;
    }
    let active = true;
    const shareUrl = buildDropShareUrl(code);
    void QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#090c18", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl("");
      });
    return () => {
      active = false;
    };
  }, [code]);

  const handleProgressUpdate = useCallback((p: DropProgress) => {
    const now = Date.now();
    if (!transferClockRef.current || transferClockRef.current.fileIndex !== p.fileIndex) {
      transferClockRef.current = { startedAt: now, fileIndex: p.fileIndex };
      setSpeedBps(0);
    } else {
      const elapsedSec = (now - transferClockRef.current.startedAt) / 1000;
      if (elapsedSec > 0.25 && p.transferredBytes > 0) {
        setSpeedBps(p.transferredBytes / elapsedSec);
      }
    }
    setProgress(p);
  }, []);

  const switchMode = (next: "send" | "receive") => {
    if (next === mode) return;
    teardownSession();
    setMode(next);
    setSessionState("idle");
    setErrorCode(null);
    setProgress(null);
    setActionNotice(null);
    setFilesExpanded(false);
    setShowHelp(false);
    setShowScanner(false);
    setDragging(false);
  };

  const mergeSelectedFiles = (picked: FileList | File[] | null, append: boolean) => {
    if (!picked) return;
    const incoming = Array.from(picked);
    if (incoming.length === 0) return;
    const maxAllowed = getEffectiveMaxFileBytes();
    if (incoming.some((f) => f.size > maxAllowed)) {
      setErrorCode("file_too_large");
      return;
    }
    setErrorCode(null);
    setFiles((prev) => {
      if (!append) return incoming;
      const existingKeys = new Set(prev.map((f) => `${f.name}:${f.size}:${f.lastModified}`));
      const unique = incoming.filter(
        (f) => !existingKeys.has(`${f.name}:${f.size}:${f.lastModified}`),
      );
      return [...prev, ...unique];
    });
  };

  const removeSingleFile = (targetIdx: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== targetIdx));
  };

  const handleDropZoneDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    if (isBusy) return;
    mergeSelectedFiles(e.dataTransfer.files, files.length > 0);
  };

  const startSenderSession = () => {
    if (files.length === 0) {
      fileInputRef.current?.click();
      return;
    }
    teardownSession();
    const nextCode = generateDropCode();
    setCode(nextCode);
    setFilesExpanded(false);
    setErrorCode(null);
    setActionNotice(null);
    setProgress(null);

    const session = new OtakaDropSession("sender", nextCode, {
      onState: (nextState) => {
        setSessionState(nextState);
        if (nextState === "connected") {
          void session.sendFiles(filesRef.current);
        } else if (nextState === "done") {
          const sentFiles = filesRef.current;
          if (sentFiles.length > 0) {
            setHistory((prev) => [
              {
                id: `sent-${Date.now()}`,
                direction: "sent",
                count: sentFiles.length,
                bytes: sentFiles.reduce((acc, f) => acc + f.size, 0),
                ts: Date.now(),
              },
              ...prev.slice(0, 4),
            ]);
          }
        }
      },
      onProgress: handleProgressUpdate,
      onError: (err) => setErrorCode(err),
    });
    sessionRef.current = session;
    session.start();
  };

  const startReceiverSession = useCallback(
    (codeOverride?: string) => {
      const clean = normalizeDropCode(codeOverride ?? inputCode);
      if (!isValidDropCode(clean)) {
        setErrorCode("invalid_code");
        return;
      }
      teardownSession();
      setReceivedFiles((prev) => {
        clearReceivedUrls(prev);
        return [];
      });
      setErrorCode(null);
      setProgress(null);

      let batchCount = 0;
      let batchBytes = 0;

      const session = new OtakaDropSession("receiver", clean, {
        onState: (nextState) => {
          setSessionState(nextState);
          if (nextState === "done" && batchCount > 0) {
            setHistory((prev) => [
              {
                id: `recv-${Date.now()}`,
                direction: "received",
                count: batchCount,
                bytes: batchBytes,
                ts: Date.now(),
              },
              ...prev.slice(0, 4),
            ]);
          }
        },
        onProgress: handleProgressUpdate,
        onFileReceived: (item) => {
          batchCount += 1;
          batchBytes += item.size;
          setReceivedFiles((prev) => [...prev, item]);
        },
        onError: (err) => setErrorCode(err),
      });
      sessionRef.current = session;
      session.start();
    },
    [clearReceivedUrls, handleProgressUpdate, inputCode, teardownSession],
  );

  // Auto-connect seamlessly when opened directly via a ?drop=XXXXXX pairing link.
  useEffect(() => {
    if (!open || mode !== "receive") return;
    const autoCode = pendingAutoConnectRef.current;
    if (!autoCode) return;
    pendingAutoConnectRef.current = null;
    startReceiverSession(autoCode);
  }, [mode, open, startReceiverSession]);

  const handleOtpChange = (index: number, raw: string) => {
    const cleaned = normalizeDropCode(raw);
    setErrorCode(null);

    if (!cleaned) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      const next = applyOtpCode(cleaned);
      otpRefs.current[Math.min(next.length, DROP_CODE_LENGTH - 1)]?.focus();
      if (isValidDropCode(next) && !isBusy) {
        startReceiverSession(next);
      }
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      const joined = next.join("");
      if (next.every((ch) => ch.length === 1) && isValidDropCode(joined) && !isBusy) {
        window.setTimeout(() => startReceiverSession(joined), 0);
      }
      return next;
    });

    if (index < DROP_CODE_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!otpDigits[index] && index > 0) {
        e.preventDefault();
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
        otpRefs.current[index - 1]?.focus();
      }
      return;
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < DROP_CODE_LENGTH - 1) {
      e.preventDefault();
      otpRefs.current[index + 1]?.focus();
    } else if (e.key === "Enter" && isValidDropCode(inputCode) && !isBusy) {
      startReceiverSession(inputCode);
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = normalizeDropCode(e.clipboardData.getData("text") || "");
    if (!pasted) return;
    applyOtpCode(pasted);
    setErrorCode(null);
    otpRefs.current[Math.min(pasted.length, DROP_CODE_LENGTH - 1)]?.focus();
    if (isValidDropCode(pasted) && !isBusy) {
      startReceiverSession(pasted);
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      const cleaned = normalizeDropCode(clip);
      if (!cleaned) return;
      applyOtpCode(cleaned);
      setErrorCode(null);
      otpRefs.current[Math.min(cleaned.length, DROP_CODE_LENGTH - 1)]?.focus();
      if (isValidDropCode(cleaned) && !isBusy) {
        startReceiverSession(cleaned);
      }
    } catch {
      otpRefs.current[0]?.focus();
    }
  };

  const handleCopy = async (kind: "code" | "link") => {
    const value = kind === "code" ? code : buildDropShareUrl(code);
    try {
      await navigator.clipboard.writeText(value);
      setCopiedWhat(kind);
      setActionNotice(null);
      window.setTimeout(() => setCopiedWhat(null), 1800);
    } catch {
      showNotice(d.copyFailed);
    }
  };

  const handleSystemShare = async () => {
    if (files.length > 0) {
      const res = await shareFilesViaSystem(files, d.title);
      if (res === "shared" || res === "cancelled") return;
      if (code) {
        const linkRes = await shareLinkViaSystem({
          title: d.title,
          text: `${d.codeLabel}: ${code}`,
          url: buildDropShareUrl(code),
        });
        if (linkRes === "shared") {
          showNotice(d.shareFallbackLink);
        }
      } else {
        showNotice(d.shareFallbackLink);
      }
      return;
    }
    if (code) {
      await shareLinkViaSystem({
        title: d.title,
        text: `${d.codeLabel}: ${code}`,
        url: buildDropShareUrl(code),
      });
    }
  };

  // Smart close: minimize into the bottom bar only during active transfers.
  const handleSmartClose = () => {
    if (isBusy) {
      setMinimized(true);
      return;
    }
    onClose();
  };

  const handleDismissMiniBar = () => {
    teardownSession();
    onClose();
  };

  if (!open || typeof document === "undefined") return null;

  const speedLabel =
    speedBps > 0 ? interpolate(d.speedUnitSec, { speed: formatDropBytes(speedBps) }) : "";

  const etaLabel = (() => {
    if (!progress || speedBps <= 0) return "";
    const remaining = Math.max(0, progress.totalBytes - progress.transferredBytes);
    if (remaining === 0) return "";
    const secs = Math.max(1, Math.round(remaining / speedBps));
    if (secs >= 60) {
      const mins = Math.floor(secs / 60);
      const rest = secs % 60;
      return `${d.etaPrefix} ${interpolate(d.etaMinutes, { min: mins, sec: rest })}`;
    }
    return `${d.etaPrefix} ${interpolate(d.etaSeconds, { sec: secs })}`;
  })();

  const statusTone = errorCode
    ? "is-error"
    : sessionState === "done"
      ? "is-done"
      : sessionState === "transferring" || sessionState === "connected"
        ? "is-live"
        : sessionState === "waiting" || sessionState === "connecting"
          ? "is-waiting"
          : "is-idle";

  const statusText = (() => {
    if (errorCode) return d.errors[errorCode];
    if (sessionState === "waiting") {
      return mode === "send" ? d.statusWaitingSender : d.statusWaitingReceiver;
    }
    if (sessionState === "connecting") return d.statusConnecting;
    if (sessionState === "connected") return d.statusConnected;
    if (sessionState === "transferring") return d.statusTransferring;
    if (sessionState === "done") {
      return mode === "send" ? d.statusDoneSender : d.statusDoneReceiver;
    }
    return null;
  })();

  const codeValid = isValidDropCode(inputCode);
  const showPairingCard = Boolean(code && sessionState !== "idle" && sessionState !== "error");
  const isSendError = mode === "send" && sessionState === "error";
  const filesSummaryText = interpolate(d.filesSummary, {
    count: files.length,
    size: `\u2066${formatDropBytes(totalSelectedBytes)}\u2069`,
  });

  // Magnetic draggable progress orb (46x46px) — zero React re-renders during drag via direct DOM transform + rAF.
  if (minimized) {
    const ringPct = sessionState === "done" ? 100 : (progress?.percent ?? 0);
    const ringOffset = ORB_RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(100, ringPct)) / 100);
    const orbLabel = errorCode
      ? d.badgeError
      : sessionState === "done"
        ? d.miniBarDoneTitle
        : sessionState === "transferring" && progress
          ? `${progress.percent}%${speedLabel ? ` · ${speedLabel}` : ""}`
          : isBusy
            ? statusText || d.badgeWaiting
            : d.miniBarReadyTitle;

    const getDismissDistance = (x: number, y: number) => {
      const { vw, vh } = getOrbBounds();
      const orbCx = x + ORB_SIZE / 2;
      const orbCy = y + ORB_SIZE / 2;
      const targetCx = vw / 2;
      const targetCy = vh - ORB_BOTTOM_SAFE - 20;
      return Math.hypot(orbCx - targetCx, orbCy - targetCy);
    };

    const scheduleOrbTransform = (x: number, y: number) => {
      orbCoordsRef.current = { x, y };
      if (orbRafRef.current !== null) return;
      orbRafRef.current = window.requestAnimationFrame(() => {
        orbRafRef.current = null;
        if (orbElRef.current) {
          const cur = orbCoordsRef.current;
          orbElRef.current.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
        }
      });
    };

    const handleOrbPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const cur = orbCoordsRef.current;
      orbDragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: cur.x,
        originY: cur.y,
        lastX: e.clientX,
        lastTime: performance.now(),
        vx: 0,
        moved: 0,
        shownDismiss: false,
        armedDismiss: false,
      };
      setOrbDragging(true);
      setOrbShowDismiss(false);
      setOrbOverDismiss(false);
    };

    const handleOrbPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = orbDragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      const now = performance.now();
      const dt = Math.max(1, now - drag.lastTime);
      drag.vx = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastTime = now;

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));

      const { minX, maxX, minY, maxY } = getOrbBounds();
      const nextX = Math.max(minX, Math.min(maxX, drag.originX + dx));
      const nextY = Math.max(minY, Math.min(maxY, drag.originY + dy));
      scheduleOrbTransform(nextX, nextY);

      if (!drag.shownDismiss && drag.moved >= ORB_DISMISS_REVEAL_PX) {
        drag.shownDismiss = true;
        setOrbShowDismiss(true);
      }

      if (drag.shownDismiss) {
        const isArmed = getDismissDistance(nextX, nextY) < ORB_DISMISS_RADIUS;
        if (isArmed !== drag.armedDismiss) {
          drag.armedDismiss = isArmed;
          setOrbOverDismiss(isArmed);
          if (isArmed && typeof navigator !== "undefined" && "vibrate" in navigator) {
            navigator.vibrate(12);
          }
        }
      }
    };

    const finishOrbDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = orbDragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      orbDragRef.current = null;
      if (orbRafRef.current !== null) {
        window.cancelAnimationFrame(orbRafRef.current);
        orbRafRef.current = null;
      }
      setOrbDragging(false);
      setOrbShowDismiss(false);
      setOrbOverDismiss(false);

      if (drag.moved < 6) {
        setMinimized(false);
        return;
      }

      const { vw, minX, maxX, minY, maxY } = getOrbBounds();
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const dropX = Math.max(minX, Math.min(maxX, drag.originX + dx));
      const dropY = Math.max(minY, Math.min(maxY, drag.originY + dy));

      if (drag.shownDismiss && getDismissDistance(dropX, dropY) < ORB_DISMISS_RADIUS) {
        handleDismissMiniBar();
        return;
      }

      // Momentum snap: flicking left/right commits in the gesture direction; otherwise snap to nearest edge.
      const side: "left" | "right" =
        Math.abs(drag.vx) >= ORB_FLICK_VELOCITY
          ? drag.vx < 0
            ? "left"
            : "right"
          : dropX + ORB_SIZE / 2 < vw / 2
            ? "left"
            : "right";

      const span = Math.max(1, maxY - minY);
      const yRatio = Math.max(0, Math.min(1, (dropY - minY) / span));
      const saved: OrbSavedPos = { side, yRatio };
      orbSavedRef.current = saved;
      saveOrbPos(saved);

      const snapped = computeSnappedCoords(saved);
      orbCoordsRef.current = snapped;
      setOrbPos(snapped);
      if (orbElRef.current) {
        orbElRef.current.style.transform = `translate3d(${snapped.x}px, ${snapped.y}px, 0)`;
      }
    };

    return createPortal(
      <div className="otk-drop-orb-layer" dir="ltr">
        {orbShowDismiss && (
          <div
            className={`otk-drop-dismiss-zone ${orbOverDismiss ? "is-armed" : ""}`}
            aria-label={d.dropToDismiss}
          >
            <span className="otk-drop-dismiss-circle" aria-hidden="true">
              <X size={16} />
            </span>
          </div>
        )}
        <button
          ref={orbElRef}
          type="button"
          className={`otk-drop-orb ${statusTone} ${orbDragging ? "is-dragging" : "is-snapping"}`}
          style={{ transform: `translate3d(${orbPos.x}px, ${orbPos.y}px, 0)` }}
          onPointerDown={handleOrbPointerDown}
          onPointerMove={handleOrbPointerMove}
          onPointerUp={finishOrbDrag}
          onPointerCancel={finishOrbDrag}
          aria-label={`${d.resumeLabel} — ${orbLabel}`}
          title={orbLabel}
        >
          <svg
            className="otk-drop-orb-ring"
            width={ORB_SIZE}
            height={ORB_SIZE}
            viewBox={`0 0 ${ORB_SIZE} ${ORB_SIZE}`}
            aria-hidden="true"
          >
            <circle
              className="otk-drop-orb-track"
              cx={ORB_SIZE / 2}
              cy={ORB_SIZE / 2}
              r={ORB_RING_RADIUS}
            />
            <circle
              className="otk-drop-orb-arc"
              cx={ORB_SIZE / 2}
              cy={ORB_SIZE / 2}
              r={ORB_RING_RADIUS}
              strokeDasharray={ORB_RING_CIRCUMFERENCE}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <span className="otk-drop-orb-core" aria-hidden="true">
            {sessionState === "transferring" && progress ? (
              <span className="otk-drop-orb-pct">{progress.percent}%</span>
            ) : isBusy ? (
              <Loader2 size={16} className="otk-drop-spin" />
            ) : sessionState === "done" && !errorCode ? (
              <Check size={16} />
            ) : (
              <Radio size={16} />
            )}
          </span>
        </button>
      </div>,
      document.body,
    );
  }

  const renderOtpInput = (idx: number) => (
    <input
      key={`drop-otp-${idx}`}
      ref={(el) => {
        otpRefs.current[idx] = el;
      }}
      type="text"
      inputMode="numeric"
      autoComplete={idx === 0 ? "one-time-code" : "off"}
      maxLength={6}
      className={`otk-drop-otp-box ${otpDigits[idx] ? "is-filled" : ""}`}
      value={otpDigits[idx] ?? ""}
      aria-label={interpolate(d.otpDigitAria, { n: idx + 1 })}
      onChange={(e) => handleOtpChange(idx, e.target.value)}
      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
      onPaste={handleOtpPaste}
      onFocus={(e) => e.currentTarget.select()}
    />
  );

  return createPortal(
    <div className="otk-drop-backdrop" onClick={handleSmartClose}>
      <div
        className="otk-drop-card"
        role="dialog"
        aria-modal="true"
        aria-label={d.title}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="otk-drop-head">
          <div className="otk-drop-brand">
            <span className="otk-drop-brand-ico" aria-hidden="true">
              <Radio size={16} />
            </span>
            <h3 dir="ltr">{d.title}</h3>
            {statusTone !== "is-idle" && (
              <span className={`otk-drop-live-dot ${statusTone}`} aria-hidden="true" />
            )}
          </div>

          <div className="otk-drop-head-actions">
            <button
              type="button"
              className={`otk-drop-icon-btn ${showHelp ? "is-active" : ""}`}
              onClick={() => setShowHelp((prev) => !prev)}
              aria-label={d.helpAria}
              title={d.helpAria}
            >
              <HelpCircle size={17} />
            </button>
            <button
              type="button"
              className="otk-drop-icon-btn"
              onClick={() => setMinimized(true)}
              aria-label={d.minimizeAria}
              title={d.minimizeAria}
            >
              <Minimize2 size={16} />
            </button>
            <button
              type="button"
              className="otk-drop-icon-btn"
              onClick={handleSmartClose}
              aria-label={isBusy ? d.minimizeAria : d.closeAria}
              title={isBusy ? d.minimizeAria : d.closeAria}
            >
              <X size={18} />
            </button>
          </div>
        </header>

        <nav className="otk-drop-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "send"}
            className={`otk-drop-tab ${mode === "send" ? "active" : ""}`}
            onClick={() => switchMode("send")}
          >
            <Send size={15} />
            <span>{d.sendTab}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "receive"}
            className={`otk-drop-tab ${mode === "receive" ? "active" : ""}`}
            onClick={() => switchMode("receive")}
          >
            <Download size={15} />
            <span>{d.receiveTab}</span>
          </button>
        </nav>

        <div className="otk-drop-body">
          {mode === "send" ? (
            <Fragment key="send-pane">
              <input
                key="drop-file-input"
                ref={fileInputRef}
                type="file"
                multiple
                hidden
                onChange={(e) => {
                  mergeSelectedFiles(e.target.files, files.length > 0);
                  e.target.value = "";
                }}
              />

              {files.length === 0 ? (
                <div
                  role="button"
                  tabIndex={0}
                  className={`otk-drop-radar ${dragging ? "is-dragging" : ""}`}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDropZoneDrop}
                >
                  <div className="otk-drop-radar-stage" aria-hidden="true">
                    <span className="otk-drop-ring is-outer" />
                    <span className="otk-drop-ring is-inner" />
                    <span className="otk-drop-radar-core">
                      <Upload size={28} />
                    </span>
                  </div>
                  <h4>{d.radarTitle}</h4>
                  <p>{opfsEnabled ? d.radarSubOpfs : d.radarSubMemory}</p>
                  <small className="otk-drop-desktop-hint">{d.pickDropHint}</small>
                </div>
              ) : (
                <div className="otk-drop-send-stack">
                  {showPairingCard ? (
                    <button
                      type="button"
                      className="otk-drop-summary-bar"
                      onClick={() => setFilesExpanded((prev) => !prev)}
                      aria-expanded={filesExpanded}
                    >
                      <span className="otk-drop-summary-text">{filesSummaryText}</span>
                      <span className="otk-drop-summary-toggle">
                        <span>{filesExpanded ? d.hideFiles : d.showFiles}</span>
                        {filesExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </span>
                    </button>
                  ) : (
                    <div className="otk-drop-list-head">
                      <span>{filesSummaryText}</span>
                      {!isBusy && (
                        <div className="otk-drop-list-actions">
                          <button
                            type="button"
                            className="otk-drop-text-btn"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Plus size={14} />
                            <span>{d.addMoreFiles}</span>
                          </button>
                          <button
                            type="button"
                            className="otk-drop-text-btn is-danger"
                            onClick={() => {
                              setFiles([]);
                              setCode("");
                              setSessionState("idle");
                              setErrorCode(null);
                            }}
                          >
                            {d.clearAllFiles}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {(!showPairingCard || filesExpanded) && (
                    <div className="otk-drop-group-list">
                      {filePreviews.map(({ file, url }, idx) => {
                        const KindIcon = getFileIcon(file.type);
                        return (
                          <div
                            key={`${file.name}-${file.size}-${idx}`}
                            className="otk-drop-file-row"
                          >
                            {url ? (
                              <img src={url} alt="" className="otk-drop-file-thumb" />
                            ) : (
                              <span className="otk-drop-file-ico" aria-hidden="true">
                                <KindIcon size={17} />
                              </span>
                            )}
                            <div className="otk-drop-file-meta">
                              <span className="otk-drop-file-name" dir="auto" title={file.name}>
                                {file.name}
                              </span>
                              <span className="otk-drop-file-size" dir="ltr">
                                {formatDropBytes(file.size)}
                              </span>
                            </div>
                            {!isBusy && (
                              <button
                                type="button"
                                className="otk-drop-file-del"
                                onClick={() => removeSingleFile(idx)}
                                aria-label={d.removeFileAria}
                                title={d.removeFileAria}
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {showPairingCard && (
                    <div className="otk-drop-pair">
                      {qrUrl && (
                        <div className="otk-drop-qr-shell">
                          <img src={qrUrl} alt={d.qrAlt} className="otk-drop-qr-img" />
                        </div>
                      )}
                      <span className="otk-drop-code-label">{d.codeLabel}</span>
                      <div className="otk-drop-code-value" dir="ltr">
                        {formatPairingCode(code)}
                      </div>
                      <div className="otk-drop-capsule">
                        <button
                          type="button"
                          className="otk-drop-capsule-btn"
                          onClick={() => void handleCopy("code")}
                          aria-label={d.copyCode}
                        >
                          {copiedWhat === "code" ? <Check size={15} /> : <Copy size={15} />}
                          <span>{copiedWhat === "code" ? d.copied : d.copyShort}</span>
                        </button>
                        <button
                          type="button"
                          className="otk-drop-capsule-btn"
                          onClick={() => void handleCopy("link")}
                          aria-label={d.copyLink}
                        >
                          {copiedWhat === "link" ? <Check size={15} /> : <Link2 size={15} />}
                          <span>{copiedWhat === "link" ? d.copied : d.copyLink}</span>
                        </button>
                        <button
                          type="button"
                          className="otk-drop-capsule-btn"
                          onClick={() => void handleSystemShare()}
                          aria-label={d.systemShare}
                        >
                          <Share2 size={15} />
                          <span>{d.shareShort}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {!showPairingCard && !isBusy && (
                    <button
                      type="button"
                      className="otk-drop-quick-share"
                      onClick={() => void handleSystemShare()}
                    >
                      <Share2 size={16} />
                      <span>{d.shareNow}</span>
                    </button>
                  )}
                </div>
              )}
            </Fragment>
          ) : (
            <Fragment key="receive-pane">
              <div className="otk-drop-receive-stage">
                <h4 className="otk-drop-receive-title">{d.receiveHeading}</h4>

                <div className="otk-drop-otp-wrap" dir="ltr">
                  <div className="otk-drop-otp-half">{OTP_FIRST_HALF.map(renderOtpInput)}</div>
                  <span className="otk-drop-otp-sep" aria-hidden="true">
                    —
                  </span>
                  <div className="otk-drop-otp-half">{OTP_SECOND_HALF.map(renderOtpInput)}</div>
                </div>

                <div className="otk-drop-recv-actions">
                  <button
                    type="button"
                    className="otk-drop-paste-ghost is-primary-soft"
                    onClick={() => setShowScanner(true)}
                  >
                    <QrCode size={15} />
                    <span>{d.scanQr}</span>
                  </button>
                  <button
                    type="button"
                    className="otk-drop-paste-ghost"
                    onClick={() => void handlePasteFromClipboard()}
                  >
                    <ClipboardPaste size={15} />
                    <span>{d.pasteCode}</span>
                  </button>
                </div>

                <p className="otk-drop-receive-hint">{d.receiveAutoHint}</p>

                {receivedFiles.length > 0 && (
                  <div className="otk-drop-received">
                    <span className="otk-drop-code-label">{d.receivedTitle}</span>
                    <div className="otk-drop-group-list">
                      {receivedFiles.map((item) => {
                        const KindIcon = getFileIcon(item.mime);
                        return (
                          <div key={item.id} className="otk-drop-file-row">
                            {item.mime.startsWith("image/") ? (
                              <img src={item.url} alt="" className="otk-drop-file-thumb" />
                            ) : (
                              <span className="otk-drop-file-ico" aria-hidden="true">
                                <KindIcon size={17} />
                              </span>
                            )}
                            <div className="otk-drop-file-meta">
                              <span className="otk-drop-file-name" dir="auto" title={item.name}>
                                {item.name}
                              </span>
                              <span className="otk-drop-file-size" dir="ltr">
                                {formatDropBytes(item.size)}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="otk-drop-save-btn"
                              onClick={() => triggerBlobDownload(item.blob, item.name)}
                            >
                              <Download size={14} />
                              <span>{d.saveFile}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </Fragment>
          )}

          {progress && (
            <div className="otk-drop-progress">
              <div className="otk-drop-progress-track">
                <div className="otk-drop-progress-fill" style={{ width: `${progress.percent}%` }} />
              </div>
              <div className="otk-drop-progress-meta">
                <span className="otk-drop-file-name">
                  {progress.fileName} ({progress.fileIndex}/{progress.fileTotal})
                </span>
                <span className="otk-drop-progress-nums" dir="ltr">
                  {progress.percent}%{speedLabel ? ` · ${speedLabel}` : ""}
                  {etaLabel ? ` · ${etaLabel}` : ""}
                </span>
              </div>
            </div>
          )}

          {actionNotice && (
            <div className="otk-drop-status is-notice" role="status">
              <span>{actionNotice}</span>
            </div>
          )}

          {statusText && (
            <div className={`otk-drop-status ${statusTone}`}>
              {isBusy && <Loader2 size={15} className="otk-drop-spin" />}
              {sessionState === "done" && !errorCode && <Check size={15} />}
              <span>{statusText}</span>
            </div>
          )}
        </div>

        <footer className="otk-drop-foot">
          {mode === "send" ? (
            isBusy ? (
              <button
                type="button"
                className="otk-drop-cta is-danger"
                onClick={() => {
                  teardownSession();
                  setSessionState("idle");
                }}
              >
                {d.cancelSession}
              </button>
            ) : (
              <button
                type="button"
                className="otk-drop-cta is-primary"
                onClick={startSenderSession}
              >
                {files.length === 0 ? (
                  <Upload size={17} />
                ) : isSendError ? (
                  <RefreshCw size={17} />
                ) : (
                  <Radio size={17} />
                )}
                <span>
                  {files.length === 0 ? d.pickAction : isSendError ? d.retryAction : d.startShare}
                </span>
              </button>
            )
          ) : isBusy ? (
            <button
              type="button"
              className="otk-drop-cta is-danger"
              onClick={() => {
                teardownSession();
                setSessionState("idle");
              }}
            >
              {d.cancelSession}
            </button>
          ) : (
            <button
              type="button"
              className="otk-drop-cta is-primary"
              disabled={!codeValid}
              onClick={() => startReceiverSession()}
            >
              <Download size={17} />
              <span>{d.connectReceive}</span>
            </button>
          )}
        </footer>

        {showHelp && (
          <div
            className="otk-drop-help-overlay"
            role="presentation"
            onClick={() => setShowHelp(false)}
          >
            <section
              className="otk-drop-help-sheet"
              aria-label={d.howItWorksTitle}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="otk-drop-help-head">
                <h4>{d.howItWorksTitle}</h4>
                <button
                  type="button"
                  className="otk-drop-help-close"
                  onClick={() => setShowHelp(false)}
                  aria-label={d.closeAria}
                >
                  <X size={16} />
                </button>
              </div>
              <ol className="otk-drop-steps">
                <li>
                  <span className="otk-drop-step-num">1</span>
                  <div>
                    <strong>{d.stepPickTitle}</strong>
                    <p>{d.stepPickDesc}</p>
                  </div>
                </li>
                <li>
                  <span className="otk-drop-step-num">2</span>
                  <div>
                    <strong>{d.stepPairTitle}</strong>
                    <p>{d.stepPairDesc}</p>
                  </div>
                </li>
                <li>
                  <span className="otk-drop-step-num">3</span>
                  <div>
                    <strong>{d.stepTransferTitle}</strong>
                    <p>{d.stepTransferDesc}</p>
                  </div>
                </li>
              </ol>
              {history.length > 0 && (
                <div className="otk-drop-history">
                  <span className="otk-drop-history-title">{d.historyTitle}</span>
                  {history.map((item) => (
                    <div key={item.id} className="otk-drop-history-row">
                      <span className={`otk-drop-history-tag is-${item.direction}`}>
                        {item.direction === "sent" ? d.historySent : d.historyReceived}
                      </span>
                      <span className="otk-drop-file-name">
                        {interpolate(d.filesSummary, {
                          count: item.count,
                          size: `\u2066${formatDropBytes(item.bytes)}\u2069`,
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        <DropQrScanner
          open={showScanner}
          onClose={() => setShowScanner(false)}
          onRequestPaste={() => void handlePasteFromClipboard()}
          onCodeDetected={(detected) => {
            setShowScanner(false);
            applyOtpCode(detected);
            setErrorCode(null);
            if (!isBusy) {
              startReceiverSession(detected);
            }
          }}
        />
      </div>
    </div>,
    document.body,
  );
}
