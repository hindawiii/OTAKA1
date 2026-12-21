export type StickerShape = "cutout" | "circle" | "squircle";

export type ChatSticker = {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
  shape: StickerShape;
  hasBorder: boolean;
  captionText?: string;
  createdAt: number;
};

const STICKER_DB_NAME = "otaka_stickers_v1";
const STICKER_STORE = "stickers";
const STICKER_EVENT = "otaka:stickers-changed";
const STICKER_SIZE = 512;
const MAX_STORED_STICKERS = 60;

function openStickerDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(STICKER_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STICKER_STORE)) {
          db.createObjectStore(STICKER_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function notifyStickerSubscribers() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(STICKER_EVENT));
  }
}

export function subscribeStickersChanged(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(STICKER_EVENT, cb);
  return () => window.removeEventListener(STICKER_EVENT, cb);
}

export async function loadStickers(): Promise<ChatSticker[]> {
  const db = await openStickerDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STICKER_STORE, "readonly");
      const req = tx.objectStore(STICKER_STORE).getAll();
      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? (req.result as ChatSticker[]) : [];
        resolve(items.sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function saveSticker(sticker: ChatSticker): Promise<ChatSticker[]> {
  const db = await openStickerDb();
  if (!db) return [sticker];
  const existing = await loadStickers();
  const trimmedOld = existing.slice(MAX_STORED_STICKERS - 1);

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STICKER_STORE, "readwrite");
      const store = tx.objectStore(STICKER_STORE);
      store.put(sticker);
      for (const oldItem of trimmedOld) {
        if (oldItem.id !== sticker.id) {
          store.delete(oldItem.id);
        }
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });

  notifyStickerSubscribers();
  return loadStickers();
}

export async function deleteSticker(id: string): Promise<ChatSticker[]> {
  const db = await openStickerDb();
  if (!db) return [];
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STICKER_STORE, "readwrite");
      tx.objectStore(STICKER_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
  notifyStickerSubscribers();
  return loadStickers();
}

/**
 * Flood-fills uniform border backgrounds starting from the four corners so flat-backdrop
 * photos become transparent cutouts 100% client-side with zero API cost.
 */
function applySmartEdgeCutout(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const d = imgData.data;

  // Respect existing alpha transparency (e.g. PNG cutouts) without over-erasing
  let transparentCorners = 0;
  const cornerCoords = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
  ];
  for (const [cx, cy] of cornerCoords) {
    if (d[(cy * width + cx) * 4 + 3] < 24) transparentCorners += 1;
  }
  if (transparentCorners >= 2) return;

  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  const thresholdSq = 46 * 46;
  const softSq = 68 * 68;

  for (const [sx, sy] of cornerCoords) {
    const startIdx = sy * width + sx;
    if (visited[startIdx]) continue;
    const baseOffset = startIdx * 4;
    if (d[baseOffset + 3] < 24) continue;
    const refR = d[baseOffset];
    const refG = d[baseOffset + 1];
    const refB = d[baseOffset + 2];

    let head = 0;
    let tail = 0;
    queue[tail++] = startIdx;
    visited[startIdx] = 1;

    while (head < tail) {
      const idx = queue[head++];
      const p = idx * 4;
      const dr = d[p] - refR;
      const dg = d[p + 1] - refG;
      const db = d[p + 2] - refB;
      const distSq = dr * dr + dg * dg + db * db;

      if (distSq > softSq) continue;

      if (distSq <= thresholdSq) {
        d[p + 3] = 0;
      } else {
        const ratio = (distSq - thresholdSq) / (softSq - thresholdSq);
        d[p + 3] = Math.min(d[p + 3], Math.round(ratio * 220));
      }

      const x = idx % width;
      const y = (idx - x) / width;
      if (x > 0 && !visited[idx - 1]) {
        visited[idx - 1] = 1;
        queue[tail++] = idx - 1;
      }
      if (x + 1 < width && !visited[idx + 1]) {
        visited[idx + 1] = 1;
        queue[tail++] = idx + 1;
      }
      if (y > 0 && !visited[idx - width]) {
        visited[idx - width] = 1;
        queue[tail++] = idx - width;
      }
      if (y + 1 < height && !visited[idx + width]) {
        visited[idx + width] = 1;
        queue[tail++] = idx + width;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

function drawSquirclePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + size - radius, y);
  ctx.quadraticCurveTo(x + size, y, x + size, y + radius);
  ctx.lineTo(x + size, y + size - radius);
  ctx.quadraticCurveTo(x + size, y + size, x + size - radius, y + size);
  ctx.lineTo(x + radius, y + size);
  ctx.quadraticCurveTo(x, y + size, x, y + size - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

export async function renderStickerWebP({
  sourceDataUrl,
  shape,
  hasBorder,
  captionText,
}: {
  sourceDataUrl: string;
  shape: StickerShape;
  hasBorder: boolean;
  captionText?: string;
}): Promise<{ dataUrl: string; width: number; height: number }> {
  if (typeof document === "undefined") {
    return { dataUrl: sourceDataUrl, width: STICKER_SIZE, height: STICKER_SIZE };
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("image load failed"));
    el.src = sourceDataUrl;
  });

  const pad = hasBorder ? 26 : 16;
  const innerSize = STICKER_SIZE - pad * 2;

  // Step 1: Draw center-cropped / fitted artwork onto an offscreen subject canvas
  const subjectCanvas = document.createElement("canvas");
  subjectCanvas.width = STICKER_SIZE;
  subjectCanvas.height = STICKER_SIZE;
  const sCtx = subjectCanvas.getContext("2d");
  if (!sCtx) {
    return { dataUrl: sourceDataUrl, width: STICKER_SIZE, height: STICKER_SIZE };
  }

  const imgW = img.naturalWidth || img.width || STICKER_SIZE;
  const imgH = img.naturalHeight || img.height || STICKER_SIZE;

  if (shape === "cutout") {
    const fitScale = Math.min(innerSize / imgW, innerSize / imgH);
    const drawW = imgW * fitScale;
    const drawH = imgH * fitScale;
    const dx = (STICKER_SIZE - drawW) / 2;
    const dy = (STICKER_SIZE - drawH) / 2;
    sCtx.drawImage(img, dx, dy, drawW, drawH);
    applySmartEdgeCutout(sCtx, STICKER_SIZE, STICKER_SIZE);
  } else {
    const coverScale = Math.max(innerSize / imgW, innerSize / imgH);
    const drawW = imgW * coverScale;
    const drawH = imgH * coverScale;
    const dx = (STICKER_SIZE - drawW) / 2;
    const dy = (STICKER_SIZE - drawH) / 2;

    sCtx.save();
    if (shape === "circle") {
      sCtx.beginPath();
      sCtx.arc(STICKER_SIZE / 2, STICKER_SIZE / 2, innerSize / 2, 0, Math.PI * 2);
      sCtx.closePath();
      sCtx.clip();
    } else {
      drawSquirclePath(sCtx, pad, pad, innerSize, Math.round(innerSize * 0.22));
      sCtx.clip();
    }
    sCtx.drawImage(img, dx, dy, drawW, drawH);
    sCtx.restore();
  }

  // Step 2: Composite die-cut white border + subtle drop shadow + optional caption onto final 512x512 WebP canvas
  const outCanvas = document.createElement("canvas");
  outCanvas.width = STICKER_SIZE;
  outCanvas.height = STICKER_SIZE;
  const outCtx = outCanvas.getContext("2d");
  if (!outCtx) {
    return { dataUrl: sourceDataUrl, width: STICKER_SIZE, height: STICKER_SIZE };
  }

  if (hasBorder) {
    if (shape === "cutout") {
      const silhouette = document.createElement("canvas");
      silhouette.width = STICKER_SIZE;
      silhouette.height = STICKER_SIZE;
      const silCtx = silhouette.getContext("2d");
      if (silCtx) {
        silCtx.drawImage(subjectCanvas, 0, 0);
        silCtx.globalCompositeOperation = "source-in";
        silCtx.fillStyle = "#ffffff";
        silCtx.fillRect(0, 0, STICKER_SIZE, STICKER_SIZE);

        outCtx.save();
        outCtx.shadowColor = "rgba(15, 23, 42, 0.28)";
        outCtx.shadowBlur = 12;
        outCtx.shadowOffsetY = 5;
        const borderRadius = 11;
        const angles = 12;
        for (let a = 0; a < angles; a += 1) {
          const rad = (a / angles) * Math.PI * 2;
          outCtx.drawImage(silhouette, Math.cos(rad) * borderRadius, Math.sin(rad) * borderRadius);
        }
        outCtx.restore();
      }
    } else {
      outCtx.save();
      outCtx.shadowColor = "rgba(15, 23, 42, 0.32)";
      outCtx.shadowBlur = 14;
      outCtx.shadowOffsetY = 6;
      outCtx.fillStyle = "#ffffff";
      const outerSize = innerSize + 20;
      const outerPad = pad - 10;
      if (shape === "circle") {
        outCtx.beginPath();
        outCtx.arc(STICKER_SIZE / 2, STICKER_SIZE / 2, outerSize / 2, 0, Math.PI * 2);
        outCtx.fill();
      } else {
        drawSquirclePath(outCtx, outerPad, outerPad, outerSize, Math.round(outerSize * 0.23));
        outCtx.fill();
      }
      outCtx.restore();
    }
  } else {
    outCtx.save();
    outCtx.shadowColor = "rgba(15, 23, 42, 0.26)";
    outCtx.shadowBlur = 12;
    outCtx.shadowOffsetY = 5;
    outCtx.drawImage(subjectCanvas, 0, 0);
    outCtx.restore();
  }

  outCtx.drawImage(subjectCanvas, 0, 0);

  const cleanCaption = captionText?.trim();
  if (cleanCaption) {
    outCtx.save();
    outCtx.font = '800 44px "Cairo", "IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif';
    outCtx.textAlign = "center";
    outCtx.textBaseline = "bottom";
    outCtx.lineJoin = "round";
    outCtx.lineWidth = 11;
    outCtx.strokeStyle = "#ffffff";
    outCtx.strokeText(cleanCaption, STICKER_SIZE / 2, STICKER_SIZE - 26, STICKER_SIZE - 48);
    outCtx.lineWidth = 5;
    outCtx.strokeStyle = "#0f172a";
    outCtx.strokeText(cleanCaption, STICKER_SIZE / 2, STICKER_SIZE - 26, STICKER_SIZE - 48);
    outCtx.fillStyle = "#ffe66d";
    outCtx.fillText(cleanCaption, STICKER_SIZE / 2, STICKER_SIZE - 26, STICKER_SIZE - 48);
    outCtx.restore();
  }

  let outUrl = outCanvas.toDataURL("image/webp", 0.88);
  if (!outUrl.startsWith("data:image/webp")) {
    outUrl = outCanvas.toDataURL("image/png");
  }
  return { dataUrl: outUrl, width: STICKER_SIZE, height: STICKER_SIZE };
}
