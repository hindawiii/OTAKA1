export type ChatLocationAttachment = {
  lat: number;
  lng: number;
  label: string;
};

export type ChatImageAttachment = {
  dataUrl: string;
  width?: number;
  height?: number;
  name?: string;
  sizeBytes?: number;
  mime?: string;
};

export type ChatFileAttachment = {
  name: string;
  size: number;
  mime: string;
  dataUrl?: string;
};

const IDB_NAME = "otaka_chat_media_v1";
const IDB_STORE = "media_blobs";

function openMediaDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveMediaBlob(key: string, dataUrl: string): Promise<boolean> {
  const db = await openMediaDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(dataUrl, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function loadMediaBlob(key: string): Promise<string | null> {
  const db = await openMediaDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(typeof req.result === "string" ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function estimateDataUrlBytes(dataUrl: string): number {
  if (!dataUrl) return 0;
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return dataUrl.length;
  const meta = dataUrl.slice(0, commaIdx).toLowerCase();
  const body = dataUrl.slice(commaIdx + 1);
  if (meta.includes(";base64")) {
    const cleanLen = body.replace(/\s+/g, "").length;
    const padding = body.endsWith("==") ? 2 : body.endsWith("=") ? 1 : 0;
    return Math.max(0, Math.floor((cleanLen * 3) / 4) - padding);
  }
  return body.length;
}

export function extractDataUrlMime(dataUrl?: string): string | undefined {
  if (!dataUrl || !dataUrl.startsWith("data:")) return undefined;
  const match = /^data:([^;,]+)/i.exec(dataUrl);
  return match?.[1]?.toLowerCase();
}

export function formatMediaFormatBadge(mime?: string, name?: string, dataUrl?: string): string {
  const resolvedMime = (mime || extractDataUrlMime(dataUrl) || "").toLowerCase();
  if (resolvedMime.includes("webp")) return "WEBP";
  if (resolvedMime.includes("png")) return "PNG";
  if (resolvedMime.includes("jpeg") || resolvedMime.includes("jpg")) return "JPG";
  if (resolvedMime.includes("gif")) return "GIF";
  if (resolvedMime.includes("svg")) return "SVG";
  if (resolvedMime.includes("avif")) return "AVIF";
  if (name) {
    const ext = /\.([a-zA-Z0-9]{2,5})(?:[?#]|$)/.exec(name)?.[1]?.toUpperCase();
    if (ext) return ext === "JPEG" ? "JPG" : ext;
  }
  return "IMG";
}

export async function compressImageToDataUrl(
  file: File,
  maxDimension = 1080,
  quality = 0.78,
): Promise<{ dataUrl: string; width: number; height: number; sizeBytes: number; mime: string }> {
  const fallbackMime = file.type || "image/jpeg";
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(file);
  });

  if (typeof document === "undefined") {
    return {
      dataUrl: rawUrl,
      width: 0,
      height: 0,
      sizeBytes: estimateDataUrlBytes(rawUrl) || file.size,
      mime: extractDataUrlMime(rawUrl) || fallbackMime,
    };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({
          dataUrl: rawUrl,
          width: w,
          height: h,
          sizeBytes: estimateDataUrlBytes(rawUrl) || file.size,
          mime: extractDataUrlMime(rawUrl) || fallbackMime,
        });
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      let out = canvas.toDataURL("image/webp", quality);
      if (!out.startsWith("data:image/webp")) {
        out = canvas.toDataURL("image/jpeg", quality);
      }
      const chosen = out.length < rawUrl.length ? out : rawUrl;
      resolve({
        dataUrl: chosen,
        width: w,
        height: h,
        sizeBytes: estimateDataUrlBytes(chosen) || file.size,
        mime: extractDataUrlMime(chosen) || fallbackMime,
      });
    };
    img.onerror = () =>
      resolve({
        dataUrl: rawUrl,
        width: 0,
        height: 0,
        sizeBytes: estimateDataUrlBytes(rawUrl) || file.size,
        mime: extractDataUrlMime(rawUrl) || fallbackMime,
      });
    img.src = rawUrl;
  });
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function extractUrls(text: string): string[] {
  if (!text) return [];
  const matches = text.match(/https?:\/\/[^\s<>"'`\u200f\u200e]+/gi) ?? [];
  return matches.map((u) => u.replace(/[.,،؛!?)"']+$/g, ""));
}

export function parseYouTubeId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{6,15}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
      if (u.pathname === "/watch") {
        const id = u.searchParams.get("v");
        return id && /^[a-zA-Z0-9_-]{6,15}$/.test(id) ? id : null;
      }
      const parts = u.pathname.split("/").filter(Boolean);
      if ((parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live") && parts[1]) {
        return /^[a-zA-Z0-9_-]{6,15}$/.test(parts[1]) ? parts[1] : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function isFacebookUrl(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.replace(/^www\./, "").toLowerCase();
    return (
      host === "facebook.com" ||
      host === "m.facebook.com" ||
      host === "fb.watch" ||
      host === "fb.com"
    );
  } catch {
    return false;
  }
}
