import { supabase } from "@/integrations/supabase/client";

export const DROP_CODE_LENGTH = 6;
export const DROP_MEMORY_MAX_FILE_BYTES = 100 * 1024 * 1024; // 100 MB RAM-safe fallback
export const DROP_OPFS_MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB direct-to-disk via OPFS
export const DROP_MAX_FILE_BYTES = DROP_MEMORY_MAX_FILE_BYTES;
export const DROP_CHUNK_BYTES = 16 * 1024; // 16 KB universally safe WebRTC frame size
const BUFFERED_HIGH_WATERMARK = 256 * 1024;
const READY_RETRY_MS = 1600;
const READY_MAX_ATTEMPTS = 8;
const OPFS_DIR_NAME = "otk-drop-tmp";

const DROP_ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

export type DropSessionState =
  "idle" | "waiting" | "connecting" | "connected" | "transferring" | "done" | "error" | "closed";

export type DropErrorCode =
  | "unsupported"
  | "invalid_code"
  | "file_too_large"
  | "channel_error"
  | "connection_failed"
  | "send_failed";

export type DropReceivedFile = {
  id: string;
  name: string;
  size: number;
  mime: string;
  blob: Blob;
  url: string;
};

export type DropProgress = {
  fileIndex: number;
  fileTotal: number;
  fileName: string;
  transferredBytes: number;
  totalBytes: number;
  percent: number;
};

type ControlMessage =
  | { type: "meta"; name: string; size: number; mime: string; index: number; total: number }
  | { type: "file-end"; index: number }
  | { type: "done" };

type SignalPayload =
  | { kind: "ready" }
  | { kind: "offer"; sdp: RTCSessionDescriptionInit }
  | { kind: "answer"; sdp: RTCSessionDescriptionInit }
  | { kind: "ice"; candidate: RTCIceCandidateInit };

export function generateDropCode(): string {
  const min = 100000;
  const range = 900000;
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return String(min + (arr[0] % range));
  }
  return String(min + Math.floor(Math.random() * range));
}

export function normalizeDropCode(raw: string): string {
  return raw.replace(/\D+/g, "").slice(0, DROP_CODE_LENGTH);
}

export function isValidDropCode(code: string): boolean {
  return new RegExp(`^\\d{${DROP_CODE_LENGTH}}$`).test(code);
}

export function sanitizeDropFilename(name: string): string {
  const withoutControls = Array.from(name)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 0x20 && code !== 0x7f;
    })
    .join("");
  const cleaned = withoutControls
    .replace(/[\\/]+/g, "_")
    .replace(/\.\.+/g, ".")
    .trim()
    .slice(0, 120);
  if (!cleaned || cleaned === "." || cleaned === "..") {
    return "otaka-file";
  }
  return cleaned;
}

export function formatDropBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(gb < 10 ? 2 : 1)} GB`;
}

export function isOpfsSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.storage !== "undefined" &&
    typeof navigator.storage.getDirectory === "function"
  );
}

export function getEffectiveMaxFileBytes(): number {
  return isOpfsSupported() ? DROP_OPFS_MAX_FILE_BYTES : DROP_MEMORY_MAX_FILE_BYTES;
}

export async function requestScreenWakeLock(): Promise<() => Promise<void>> {
  if (typeof navigator === "undefined") return async () => undefined;
  const nav = navigator as Navigator & {
    wakeLock?: {
      request: (type: "screen") => Promise<{ release: () => Promise<void> }>;
    };
  };
  if (!nav.wakeLock) return async () => undefined;
  try {
    const sentinel = await nav.wakeLock.request("screen");
    return async () => {
      try {
        await sentinel.release();
      } catch {
        /* ignore release errors if already released by OS */
      }
    };
  } catch {
    return async () => undefined;
  }
}

export function computeTransferPercent(transferred: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const pct = Math.round((transferred / total) * 100);
  return Math.max(0, Math.min(100, pct));
}

export function buildDropShareUrl(code: string, origin?: string): string {
  const clean = normalizeDropCode(code);
  const base =
    origin ??
    (typeof window !== "undefined" ? window.location.origin : "https://otakame.vercel.app");
  return `${base}/dashboard?drop=${clean}`;
}

export function canNativeShareFiles(files: File[]): boolean {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") return false;
  if (typeof navigator.canShare !== "function") return false;
  try {
    return navigator.canShare({ files });
  } catch {
    return false;
  }
}

export async function shareFilesViaSystem(
  files: File[],
  title?: string,
  text?: string,
): Promise<"shared" | "cancelled" | "unsupported" | "error"> {
  if (!canNativeShareFiles(files)) return "unsupported";
  try {
    await navigator.share({ files, title, text });
    return "shared";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return "cancelled";
    }
    return "error";
  }
}

export async function shareLinkViaSystem(data: {
  title?: string;
  text?: string;
  url: string;
}): Promise<"shared" | "cancelled" | "unsupported" | "error"> {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return "unsupported";
  }
  try {
    await navigator.share(data);
    return "shared";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return "cancelled";
    }
    return "error";
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = sanitizeDropFilename(filename);
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function fetchMediaAsFile(src: string, fallbackName = "otaka-media"): Promise<File> {
  const res = await fetch(src);
  if (!res.ok) throw new Error("fetch_failed");
  const blob = await res.blob();
  const extFromMime =
    blob.type
      .split("/")[1]
      ?.split("+")[0]
      ?.replace(/[^a-z0-9]/gi, "") || "bin";
  const safeBase = sanitizeDropFilename(fallbackName);
  const fileName = safeBase.includes(".") ? safeBase : `${safeBase}.${extFromMime}`;
  return new File([blob], fileName, { type: blob.type || "application/octet-stream" });
}

type SessionCallbacks = {
  onState: (state: DropSessionState) => void;
  onProgress: (progress: DropProgress) => void;
  onFileReceived?: (file: DropReceivedFile) => void;
  onError: (code: DropErrorCode) => void;
};

/**
 * Direct WebRTC P2P file transfer session using existing Supabase Realtime Broadcast
 * strictly as a lightweight signaling handshake (zero files stored on the server).
 */
export class OtakaDropSession {
  private readonly role: "sender" | "receiver";
  private readonly code: string;
  private readonly callbacks: SessionCallbacks;
  private channel: ReturnType<typeof supabase.channel> | null = null;
  private pc: RTCPeerConnection | null = null;
  private dc: RTCDataChannel | null = null;
  private closed = false;
  private readyTimer: number | null = null;
  private pendingIce: RTCIceCandidateInit[] = [];
  private offerSent = false;

  // Receiver assembly state (OPFS disk writer preferred; RAM Blob fallback)
  private activeMeta: Extract<ControlMessage, { type: "meta" }> | null = null;
  private receivedChunks: Uint8Array[] = [];
  private receivedBytes = 0;
  private opfsWriter: FileSystemWritableFileStream | null = null;
  private opfsFileHandle: FileSystemFileHandle | null = null;
  private opfsTempName: string | null = null;
  private opfsWriteChain: Promise<void> = Promise.resolve();
  private opfsTempNames: string[] = [];
  private usingOpfs = false;

  constructor(role: "sender" | "receiver", code: string, callbacks: SessionCallbacks) {
    this.role = role;
    this.code = normalizeDropCode(code);
    this.callbacks = callbacks;
  }

  private isSupported(): boolean {
    return typeof window !== "undefined" && typeof window.RTCPeerConnection === "function";
  }

  private async sendSignal(payload: SignalPayload): Promise<void> {
    if (!this.channel || this.closed) return;
    try {
      await this.channel.send({
        type: "broadcast",
        event: "signal",
        payload,
      });
    } catch {
      /* ignore transient broadcast failures */
    }
  }

  private clearReadyTimer(): void {
    if (this.readyTimer !== null) {
      window.clearInterval(this.readyTimer);
      this.readyTimer = null;
    }
  }

  private ensurePeerConnection(): RTCPeerConnection {
    if (this.pc) return this.pc;
    const pc = new RTCPeerConnection({ iceServers: DROP_ICE_SERVERS });

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        void this.sendSignal({ kind: "ice", candidate: ev.candidate.toJSON() });
      }
    };

    pc.onconnectionstatechange = () => {
      if (this.closed) return;
      if (pc.connectionState === "failed" || pc.connectionState === "disconnected") {
        this.callbacks.onError("connection_failed");
        this.callbacks.onState("error");
      }
    };

    if (this.role === "receiver") {
      pc.ondatachannel = (ev) => {
        this.attachDataChannel(ev.channel);
      };
    }

    this.pc = pc;
    return pc;
  }

  private async flushPendingIce(): Promise<void> {
    if (!this.pc || !this.pc.remoteDescription) return;
    while (this.pendingIce.length > 0) {
      const candidate = this.pendingIce.shift();
      if (!candidate) continue;
      try {
        await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        /* ignore stale ICE candidates */
      }
    }
  }

  private attachDataChannel(channel: RTCDataChannel): void {
    this.dc = channel;
    channel.binaryType = "arraybuffer";
    channel.bufferedAmountLowThreshold = BUFFERED_HIGH_WATERMARK / 2;

    channel.onopen = () => {
      if (this.closed) return;
      this.clearReadyTimer();
      this.callbacks.onState("connected");
    };

    channel.onerror = () => {
      if (this.closed) return;
      this.callbacks.onError("connection_failed");
      this.callbacks.onState("error");
    };

    channel.onclose = () => {
      if (this.closed) return;
      this.callbacks.onState("closed");
    };

    if (this.role === "receiver") {
      channel.onmessage = (ev) => {
        this.handleReceiverMessage(ev.data);
      };
    }
  }

  private async initOpfsWriter(safeName: string, index: number): Promise<boolean> {
    if (!isOpfsSupported()) return false;
    try {
      const root = await navigator.storage.getDirectory();
      const dir = await root.getDirectoryHandle(OPFS_DIR_NAME, { create: true });
      const tempName = `${Date.now()}-${index}-${safeName.slice(0, 48)}`;
      const handle = await dir.getFileHandle(tempName, { create: true });
      const writer = await handle.createWritable();
      this.opfsFileHandle = handle;
      this.opfsWriter = writer;
      this.opfsTempName = tempName;
      this.opfsTempNames.push(tempName);
      this.usingOpfs = true;
      return true;
    } catch {
      this.usingOpfs = false;
      return false;
    }
  }

  private async cleanupOpfsFiles(): Promise<void> {
    if (!isOpfsSupported() || this.opfsTempNames.length === 0) return;
    try {
      const root = await navigator.storage.getDirectory();
      const dir = await root.getDirectoryHandle(OPFS_DIR_NAME, { create: false });
      for (const name of this.opfsTempNames) {
        try {
          await dir.removeEntry(name);
        } catch {
          /* ignore already removed entry */
        }
      }
    } catch {
      /* ignore missing dir */
    }
    this.opfsTempNames = [];
  }

  private handleReceiverMessage(data: unknown): void {
    const maxBytes = getEffectiveMaxFileBytes();
    if (typeof data === "string") {
      try {
        const msg = JSON.parse(data) as ControlMessage;
        if (msg.type === "meta") {
          if (msg.size > maxBytes) {
            this.callbacks.onError("file_too_large");
            this.callbacks.onState("error");
            this.close();
            return;
          }
          const safeName = sanitizeDropFilename(msg.name);
          this.activeMeta = {
            ...msg,
            name: safeName,
          };
          this.receivedChunks = [];
          this.receivedBytes = 0;
          this.usingOpfs = false;
          this.opfsWriter = null;
          this.opfsFileHandle = null;
          this.opfsTempName = null;
          this.opfsWriteChain = this.initOpfsWriter(safeName, msg.index).then(() => undefined);
          this.callbacks.onState("transferring");
          this.callbacks.onProgress({
            fileIndex: msg.index,
            fileTotal: msg.total,
            fileName: safeName,
            transferredBytes: 0,
            totalBytes: msg.size,
            percent: 0,
          });
        } else if (msg.type === "file-end" && this.activeMeta) {
          const meta = this.activeMeta;
          const memChunks = this.receivedChunks;
          this.activeMeta = null;
          this.receivedChunks = [];
          this.receivedBytes = 0;
          this.opfsWriteChain = this.opfsWriteChain.then(async () => {
            if (this.closed) return;
            try {
              if (this.usingOpfs && this.opfsWriter && this.opfsFileHandle) {
                const writer = this.opfsWriter;
                const handle = this.opfsFileHandle;
                this.opfsWriter = null;
                this.opfsFileHandle = null;
                this.usingOpfs = false;
                await writer.close();
                const diskFile = await handle.getFile();
                const typedBlob = new Blob([diskFile], {
                  type: meta.mime || diskFile.type || "application/octet-stream",
                });
                const url = URL.createObjectURL(typedBlob);
                this.callbacks.onFileReceived?.({
                  id: `${Date.now()}-${msg.index}`,
                  name: meta.name,
                  size: diskFile.size,
                  mime: typedBlob.type,
                  blob: typedBlob,
                  url,
                });
              } else {
                const parts = memChunks.map((chunk) => chunk.slice().buffer as ArrayBuffer);
                const blob = new Blob(parts, {
                  type: meta.mime || "application/octet-stream",
                });
                const url = URL.createObjectURL(blob);
                this.callbacks.onFileReceived?.({
                  id: `${Date.now()}-${msg.index}`,
                  name: meta.name,
                  size: blob.size,
                  mime: blob.type,
                  blob,
                  url,
                });
              }
            } catch {
              if (!this.closed) {
                this.callbacks.onError("send_failed");
                this.callbacks.onState("error");
              }
            }
          });
        } else if (msg.type === "done") {
          void this.opfsWriteChain.then(() => {
            if (!this.closed) this.callbacks.onState("done");
          });
        }
      } catch {
        /* ignore malformed control frame */
      }
      return;
    }

    if (data instanceof ArrayBuffer && this.activeMeta) {
      const cap = this.usingOpfs ? DROP_OPFS_MAX_FILE_BYTES : maxBytes;
      if (this.receivedBytes + data.byteLength > cap) {
        this.callbacks.onError("file_too_large");
        this.callbacks.onState("error");
        this.close();
        return;
      }
      this.receivedBytes += data.byteLength;
      const bytesNow = this.receivedBytes;
      const meta = this.activeMeta;
      const copy = new Uint8Array(data);
      this.opfsWriteChain = this.opfsWriteChain.then(async () => {
        if (this.closed) return;
        if (this.usingOpfs && this.opfsWriter) {
          await this.opfsWriter.write(copy);
        } else {
          if (bytesNow > DROP_MEMORY_MAX_FILE_BYTES) {
            this.callbacks.onError("file_too_large");
            this.callbacks.onState("error");
            this.close();
            return;
          }
          this.receivedChunks.push(copy);
        }
      });
      this.callbacks.onProgress({
        fileIndex: meta.index,
        fileTotal: meta.total,
        fileName: meta.name,
        transferredBytes: bytesNow,
        totalBytes: meta.size,
        percent: computeTransferPercent(bytesNow, meta.size),
      });
    }
  }

  private async handleSignal(payload: SignalPayload): Promise<void> {
    if (this.closed) return;
    try {
      if (payload.kind === "ready" && this.role === "sender" && !this.offerSent) {
        this.offerSent = true;
        this.callbacks.onState("connecting");
        const pc = this.ensurePeerConnection();
        const dc = pc.createDataChannel("otaka-drop", { ordered: true });
        this.attachDataChannel(dc);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await this.sendSignal({ kind: "offer", sdp: offer });
        return;
      }

      if (payload.kind === "offer" && this.role === "receiver") {
        this.clearReadyTimer();
        this.callbacks.onState("connecting");
        const pc = this.ensurePeerConnection();
        await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        await this.flushPendingIce();
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await this.sendSignal({ kind: "answer", sdp: answer });
        return;
      }

      if (payload.kind === "answer" && this.role === "sender" && this.pc) {
        if (!this.pc.currentRemoteDescription) {
          await this.pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          await this.flushPendingIce();
        }
        return;
      }

      if (payload.kind === "ice") {
        if (this.pc?.remoteDescription) {
          await this.pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
        } else {
          this.pendingIce.push(payload.candidate);
        }
      }
    } catch {
      this.callbacks.onError("connection_failed");
      this.callbacks.onState("error");
    }
  }

  start(): void {
    if (!this.isSupported()) {
      this.callbacks.onError("unsupported");
      this.callbacks.onState("error");
      return;
    }
    if (!isValidDropCode(this.code)) {
      this.callbacks.onError("invalid_code");
      this.callbacks.onState("error");
      return;
    }

    const hasSupabaseEnv = Boolean(
      import.meta.env?.VITE_SUPABASE_URL && import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY,
    );
    if (!hasSupabaseEnv) {
      this.callbacks.onError("channel_error");
      this.callbacks.onState("error");
      return;
    }

    this.callbacks.onState("waiting");
    let channel: ReturnType<typeof supabase.channel>;
    try {
      channel = supabase.channel(`otk-drop-${this.code}`, {
        config: { broadcast: { self: false } },
      });
    } catch {
      this.callbacks.onError("channel_error");
      this.callbacks.onState("error");
      return;
    }

    channel.on("broadcast", { event: "signal" }, ({ payload }) => {
      void this.handleSignal(payload as SignalPayload);
    });

    channel.subscribe((status) => {
      if (this.closed) return;
      if (status === "SUBSCRIBED") {
        if (this.role === "receiver") {
          let attempts = 0;
          void this.sendSignal({ kind: "ready" });
          this.readyTimer = window.setInterval(() => {
            attempts += 1;
            if (this.closed || attempts >= READY_MAX_ATTEMPTS || this.pc?.remoteDescription) {
              this.clearReadyTimer();
              return;
            }
            void this.sendSignal({ kind: "ready" });
          }, READY_RETRY_MS);
        }
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        this.callbacks.onError("channel_error");
        this.callbacks.onState("error");
      }
    });

    this.channel = channel;
  }

  private waitForBufferDrain(dc: RTCDataChannel): Promise<void> {
    if (dc.bufferedAmount < BUFFERED_HIGH_WATERMARK) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        dc.removeEventListener("bufferedamountlow", onLow);
        dc.removeEventListener("close", onClose);
      };
      const onLow = () => {
        cleanup();
        resolve();
      };
      const onClose = () => {
        cleanup();
        reject(new Error("channel_closed"));
      };
      dc.addEventListener("bufferedamountlow", onLow);
      dc.addEventListener("close", onClose);
    });
  }

  async sendFiles(files: File[]): Promise<void> {
    const dc = this.dc;
    if (!dc || dc.readyState !== "open") {
      this.callbacks.onError("send_failed");
      return;
    }

    for (const f of files) {
      if (f.size > DROP_OPFS_MAX_FILE_BYTES) {
        this.callbacks.onError("file_too_large");
        this.callbacks.onState("error");
        return;
      }
    }

    this.callbacks.onState("transferring");
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const safeName = sanitizeDropFilename(file.name);
        const meta: ControlMessage = {
          type: "meta",
          name: safeName,
          size: file.size,
          mime: file.type || "application/octet-stream",
          index: i + 1,
          total: files.length,
        };
        dc.send(JSON.stringify(meta));

        let offset = 0;
        while (offset < file.size) {
          if (this.closed || dc.readyState !== "open") {
            throw new Error("channel_closed");
          }
          const slice = file.slice(offset, offset + DROP_CHUNK_BYTES);
          const buf = await slice.arrayBuffer();
          await this.waitForBufferDrain(dc);
          dc.send(buf);
          offset += buf.byteLength;
          this.callbacks.onProgress({
            fileIndex: i + 1,
            fileTotal: files.length,
            fileName: safeName,
            transferredBytes: offset,
            totalBytes: file.size,
            percent: computeTransferPercent(offset, file.size),
          });
        }

        dc.send(JSON.stringify({ type: "file-end", index: i + 1 } satisfies ControlMessage));
      }

      dc.send(JSON.stringify({ type: "done" } satisfies ControlMessage));
      this.callbacks.onState("done");
    } catch {
      if (!this.closed) {
        this.callbacks.onError("send_failed");
        this.callbacks.onState("error");
      }
    }
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.clearReadyTimer();
    try {
      this.dc?.close();
    } catch {
      /* ignore */
    }
    try {
      this.pc?.close();
    } catch {
      /* ignore */
    }
    if (this.channel) {
      void supabase.removeChannel(this.channel);
    }
    if (this.opfsWriter) {
      void this.opfsWriter.abort().catch(() => undefined);
      this.opfsWriter = null;
    }
    this.opfsFileHandle = null;
    this.opfsTempName = null;
    this.usingOpfs = false;
    void this.cleanupOpfsFiles();
    this.dc = null;
    this.pc = null;
    this.channel = null;
  }
}
