import { isIP } from "node:net";
import { isFacebookUrl, parseYouTubeId } from "./chat-media";

export type LinkPreviewData = {
  url: string;
  provider: "youtube" | "facebook" | "web";
  domain: string;
  title: string;
  description?: string;
  author?: string;
  image?: string;
  youtubeId?: string;
};

type CacheEntry = {
  expiresAt: number;
  data: LinkPreviewData;
};

const PREVIEW_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_SIZE = 180;

function isPrivateOrBlockedHost(hostname: string): boolean {
  const host = hostname
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "metadata.google.internal"
  ) {
    return true;
  }

  const ipType = isIP(host);
  if (ipType === 4) {
    const parts = host.split(".").map((n) => Number(n));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  } else if (ipType === 6) {
    if (
      host === "::1" ||
      host === "::" ||
      host.startsWith("fe80:") ||
      host.startsWith("fc") ||
      host.startsWith("fd")
    ) {
      return true;
    }
  }

  return false;
}

export function validateExternalPreviewUrl(rawUrl: string): URL | null {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password) return null;
  if (isPrivateOrBlockedHost(parsed.hostname)) return null;
  return parsed;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function readMetaTag(html: string, key: string): string | undefined {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']{1,500})["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']{1,500})["'][^>]+(?:property|name)=["']${escaped}["']`,
      "i",
    ),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return decodeHtmlEntities(m[1]);
  }
  return undefined;
}

function sanitizeImageUrl(candidate: string | undefined, baseUrl: URL): string | undefined {
  if (!candidate) return undefined;
  try {
    const resolved = new URL(candidate, baseUrl);
    if (
      (resolved.protocol === "http:" || resolved.protocol === "https:") &&
      !isPrivateOrBlockedHost(resolved.hostname)
    ) {
      return resolved.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function setCachedPreview(key: string, data: LinkPreviewData) {
  if (PREVIEW_CACHE.size >= MAX_CACHE_SIZE) {
    const oldest = PREVIEW_CACHE.keys().next().value;
    if (oldest) PREVIEW_CACHE.delete(oldest);
  }
  PREVIEW_CACHE.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, data });
}

export async function resolveLinkPreview(rawUrl: string): Promise<LinkPreviewData | null> {
  const safeUrl = validateExternalPreviewUrl(rawUrl);
  if (!safeUrl) return null;

  const cacheKey = safeUrl.toString();
  const cached = PREVIEW_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const domain = safeUrl.hostname.replace(/^www\./, "");
  const ytId = parseYouTubeId(cacheKey);

  if (ytId) {
    const fallbackYt: LinkPreviewData = {
      url: cacheKey,
      provider: "youtube",
      domain: "youtube.com",
      youtubeId: ytId,
      title: "مقطع فيديو من يوتيوب",
      image: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
    };
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${ytId}`,
      )}&format=json`;
      const res = await fetch(oembedUrl, {
        signal: AbortSignal.timeout(4000),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const json = (await res.json()) as {
          title?: string;
          author_name?: string;
          thumbnail_url?: string;
        };
        const out: LinkPreviewData = {
          url: cacheKey,
          provider: "youtube",
          domain: "youtube.com",
          youtubeId: ytId,
          title: json.title?.trim() || fallbackYt.title,
          author: json.author_name?.trim(),
          image: sanitizeImageUrl(json.thumbnail_url, safeUrl) || fallbackYt.image,
        };
        setCachedPreview(cacheKey, out);
        return out;
      }
    } catch {
      /* fallback below */
    }
    setCachedPreview(cacheKey, fallbackYt);
    return fallbackYt;
  }

  const isFb = isFacebookUrl(cacheKey);
  const fallbackGeneric: LinkPreviewData = {
    url: cacheKey,
    provider: isFb ? "facebook" : "web",
    domain,
    title: isFb ? "منشور أو فيديو من فيسبوك" : domain,
    description: isFb
      ? "افتح الرابط لمعاينة المحتوى مباشرة على فيسبوك بأمان."
      : safeUrl.pathname !== "/"
        ? safeUrl.pathname
        : undefined,
  };

  try {
    const res = await fetch(cacheKey, {
      signal: AbortSignal.timeout(4500),
      redirect: "manual",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; OTAKALinkPreview/1.0)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok) {
      setCachedPreview(cacheKey, fallbackGeneric);
      return fallbackGeneric;
    }
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) {
      setCachedPreview(cacheKey, fallbackGeneric);
      return fallbackGeneric;
    }

    const rawHtml = (await res.text()).slice(0, 120_000);
    const titleTagMatch = rawHtml.match(/<title[^>]*>([^<]{1,300})<\/title>/i);
    const ogTitle = readMetaTag(rawHtml, "og:title") || readMetaTag(rawHtml, "twitter:title");
    const ogDesc = readMetaTag(rawHtml, "og:description") || readMetaTag(rawHtml, "description");
    const ogImg = sanitizeImageUrl(
      readMetaTag(rawHtml, "og:image") || readMetaTag(rawHtml, "twitter:image"),
      safeUrl,
    );
    const ogSite = readMetaTag(rawHtml, "og:site_name");

    const title =
      ogTitle ||
      (titleTagMatch?.[1] ? decodeHtmlEntities(titleTagMatch[1]) : "") ||
      fallbackGeneric.title;
    const out: LinkPreviewData = {
      url: cacheKey,
      provider: isFb ? "facebook" : "web",
      domain: ogSite || domain,
      title:
        isFb && /log\s*in|sign\s*up|facebook/i.test(title) && title.length < 28
          ? fallbackGeneric.title
          : title,
      description: ogDesc || fallbackGeneric.description,
      image: ogImg,
    };
    setCachedPreview(cacheKey, out);
    return out;
  } catch {
    setCachedPreview(cacheKey, fallbackGeneric);
    return fallbackGeneric;
  }
}
