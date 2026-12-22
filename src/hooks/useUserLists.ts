import { useCallback, useEffect, useState } from "react";

export type TrackingStatus = "watching" | "planned" | "completed" | "dropped";

export type TrackingItem = {
  id: number;
  title: string;
  cover: string;
  status: TrackingStatus;
  progress: number;
  total?: number | null;
  score?: number | null;
  note?: string;
  type?: "ANIME" | "MANGA";
  genres?: string[];
  siteUrl?: string;
  addedAt: number;
};

const KEY = "otaku.tracking.v1";
const VALID_STATUSES = new Set<TrackingStatus>(["watching", "planned", "completed", "dropped"]);
const MAX_IMPORT_ITEMS = 500;

function isSafeHttpUrl(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

export function serializeWatchlistExport(items: TrackingItem[]): string {
  return JSON.stringify(
    {
      app: "OTAKA",
      version: 1,
      exportedAt: new Date().toISOString(),
      items,
    },
    null,
    2,
  );
}

export function parseWatchlistImport(rawJson: string): TrackingItem[] | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && Array.isArray((parsed as { items?: unknown }).items)
        ? (parsed as { items: unknown[] }).items
        : null;
    if (!list) return null;

    const clean: TrackingItem[] = [];
    for (const entry of list.slice(0, MAX_IMPORT_ITEMS)) {
      if (!entry || typeof entry !== "object") continue;
      const rec = entry as Record<string, unknown>;
      const title = typeof rec.title === "string" ? rec.title.trim().slice(0, 180) : "";
      const id =
        typeof rec.id === "number" && Number.isFinite(rec.id) && rec.id > 0
          ? Math.floor(rec.id)
          : 0;
      if (!title || !id) continue;

      const statusRaw = typeof rec.status === "string" ? rec.status : "planned";
      const status: TrackingStatus = VALID_STATUSES.has(statusRaw as TrackingStatus)
        ? (statusRaw as TrackingStatus)
        : "planned";

      const progressRaw =
        typeof rec.progress === "number" && Number.isFinite(rec.progress)
          ? Math.max(0, Math.floor(rec.progress))
          : 0;
      const totalRaw =
        typeof rec.total === "number" && Number.isFinite(rec.total) && rec.total > 0
          ? Math.floor(rec.total)
          : null;
      const progress = totalRaw ? Math.min(progressRaw, totalRaw) : progressRaw;

      const scoreRaw =
        typeof rec.score === "number" && Number.isFinite(rec.score)
          ? Math.min(10, Math.max(1, Math.round(rec.score)))
          : null;

      const note =
        typeof rec.note === "string" && rec.note.trim() ? rec.note.trim().slice(0, 240) : undefined;
      const type = rec.type === "MANGA" || rec.type === "ANIME" ? rec.type : undefined;
      const genres = Array.isArray(rec.genres)
        ? rec.genres
            .filter((g): g is string => typeof g === "string" && g.trim().length > 0)
            .slice(0, 8)
        : undefined;
      const siteUrl = isSafeHttpUrl(rec.siteUrl) || undefined;
      const cover = isSafeHttpUrl(rec.cover);
      const addedAt =
        typeof rec.addedAt === "number" && Number.isFinite(rec.addedAt) && rec.addedAt > 0
          ? Math.floor(rec.addedAt)
          : Date.now();

      clean.push({
        id,
        title,
        cover,
        status,
        progress,
        total: totalRaw,
        score: scoreRaw,
        note,
        type,
        genres,
        siteUrl,
        addedAt,
      });
    }
    return clean;
  } catch {
    return null;
  }
}

function read(): TrackingItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function write(items: TrackingItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("otaku-tracking-changed"));
}

export function useUserLists() {
  const [items, setItems] = useState<TrackingItem[]>([]);

  useEffect(() => {
    setItems(read());
    const onChange = () => setItems(read());
    window.addEventListener("otaku-tracking-changed", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("otaku-tracking-changed", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const upsert = useCallback((item: Omit<TrackingItem, "addedAt"> & { addedAt?: number }) => {
    const list = read();
    const idx = list.findIndex((x) => x.id === item.id);
    const merged: TrackingItem = { addedAt: Date.now(), ...item };
    if (idx >= 0) list[idx] = { ...list[idx], ...merged };
    else list.push(merged);
    write(list);
  }, []);

  const importItems = useCallback((incoming: TrackingItem[]): number => {
    const list = read();
    const byId = new Map<number, TrackingItem>();
    for (const existing of list) byId.set(existing.id, existing);

    let touched = 0;
    for (const item of incoming) {
      const existing = byId.get(item.id);
      if (!existing) {
        byId.set(item.id, item);
        touched++;
      } else {
        byId.set(item.id, {
          ...existing,
          ...item,
          progress: Math.max(existing.progress, item.progress),
          score: item.score ?? existing.score ?? null,
          note: item.note || existing.note,
          cover: item.cover || existing.cover,
          siteUrl: item.siteUrl || existing.siteUrl,
        });
        touched++;
      }
    }
    write(Array.from(byId.values()));
    return touched;
  }, []);

  const remove = useCallback((id: number) => {
    write(read().filter((x) => x.id !== id));
  }, []);

  const updateProgress = useCallback((id: number, delta: number) => {
    const list = read();
    const it = list.find((x) => x.id === id);
    if (!it) return;
    it.progress = Math.max(0, it.progress + delta);
    if (it.total && it.progress >= it.total) {
      it.progress = it.total;
      it.status = "completed";
    }
    write(list);
  }, []);

  const setStatus = useCallback((id: number, status: TrackingStatus) => {
    const list = read();
    const it = list.find((x) => x.id === id);
    if (!it) return;
    it.status = status;
    write(list);
  }, []);

  const setScore = useCallback((id: number, score: number | null) => {
    const list = read();
    const it = list.find((x) => x.id === id);
    if (!it) return;
    if (score == null || !Number.isFinite(score)) {
      it.score = null;
    } else {
      it.score = Math.min(10, Math.max(1, Math.round(score)));
    }
    write(list);
  }, []);

  const setNote = useCallback((id: number, note: string) => {
    const list = read();
    const it = list.find((x) => x.id === id);
    if (!it) return;
    const clean = note.trim().slice(0, 240);
    if (clean) it.note = clean;
    else delete it.note;
    write(list);
  }, []);

  return { items, upsert, importItems, remove, updateProgress, setStatus, setScore, setNote };
}
