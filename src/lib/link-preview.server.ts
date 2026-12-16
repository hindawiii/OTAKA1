import { lookup } from "node:dns/promises";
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
export const MAX_PREVIEW_HTML_BYTES = 120 * 1024;
const MAX_PREVIEW_OEMBED_BYTES = 32 * 1024;

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split(".").map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

function isPrivateOrReservedIpv6(rawIp: string): boolean {
  const normalized = rawIp.split("%")[0].trim().toLowerCase();
  if (!normalized || normalized === "::" || normalized === "::1") return true;

  if (normalized.startsWith("::ffff:")) {
    const mapped = normalized.slice("::ffff:".length);
    if (isIP(mapped) === 4) {
      return isPrivateOrReservedIpv4(mapped);
    }
    const hexPair = mapped.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hexPair) {
      const hi = Number.parseInt(hexPair[1], 16);
      const lo = Number.parseInt(hexPair[2], 16);
      const ipv4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
      return isPrivateOrReservedIpv4(ipv4);
    }
    return true;
  }

  const firstColon = normalized.indexOf(":");
  const firstSegment = firstColon === -1 ? normalized : normalized.slice(0, firstColon);
  const firstHextet = firstSegment ? Number.parseInt(firstSegment, 16) : 0;
  if (Number.isNaN(firstHextet)) return true;

  // Unique local (fc00::/7), link-local (fe80::/10), multicast (ff00::/8)
  if ((firstHextet & 0xfe00) === 0xfc00) return true;
  if ((firstHextet & 0xffc0) === 0xfe80) return true;
  if ((firstHextet & 0xff00) === 0xff00) return true;

  return false;
}

export function isPrivateOrBlockedHost(hostname: string): boolean {
  const host = hostname
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/\.+$/, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".arpa") ||
    host === "metadata.google.internal"
  ) {
    return true;
  }

  const ipType = isIP(host);
  if (ipType === 4) {
    return isPrivateOrReservedIpv4(host);
  }
  if (ipType === 6) {
    return isPrivateOrReservedIpv6(host);
  }

  return false;
}

export type DnsLookupFn = (hostname: string) => Promise<{ address: string; family: number }[]>;

const defaultDnsLookup: DnsLookupFn = (hostname) => lookup(hostname, { all: true, verbatim: true });

export async function verifyPublicHostWithDns(
  hostname: string,
  dnsLookup: DnsLookupFn = defaultDnsLookup,
): Promise<boolean> {
  if (isPrivateOrBlockedHost(hostname)) return false;

  const cleanHost = hostname.trim().replace(/^\[|\]$/g, "");
  if (isIP(cleanHost) !== 0) {
    return true;
  }

  try {
    const records = await dnsLookup(cleanHost);
    if (!Array.isArray(records) || records.length === 0) return false;
    for (const record of records) {
      if (!record?.address || isPrivateOrBlockedHost(record.address)) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export async function readTextWithByteLimit(
  response: Response,
  maxBytes: number = MAX_PREVIEW_HTML_BYTES,
): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (totalBytes < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;

      const remaining = maxBytes - totalBytes;
      if (value.byteLength >= remaining) {
        chunks.push(value.subarray(0, remaining));
        totalBytes += remaining;
        await reader.cancel().catch(() => undefined);
        break;
      }

      chunks.push(value);
      totalBytes += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8", { fatal: false }).decode(combined);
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

export async function resolveLinkPreview(
  rawUrl: string,
  locale: "ar" | "en" = "ar",
): Promise<LinkPreviewData | null> {
  const safeUrl = validateExternalPreviewUrl(rawUrl);
  if (!safeUrl) return null;

  const isEn = locale === "en";
  const urlKey = safeUrl.toString();
  const cacheKey = `${locale}:${urlKey}`;
  const cached = PREVIEW_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const isSafeResolvedHost = await verifyPublicHostWithDns(safeUrl.hostname);
  if (!isSafeResolvedHost) {
    return null;
  }

  const domain = safeUrl.hostname.replace(/^www\./, "");
  const ytId = parseYouTubeId(urlKey);

  if (ytId) {
    const fallbackYt: LinkPreviewData = {
      url: urlKey,
      provider: "youtube",
      domain: "youtube.com",
      youtubeId: ytId,
      title: isEn ? "YouTube video" : "مقطع فيديو من يوتيوب",
      image: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
    };
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${ytId}`,
      )}&format=json`;
      const res = await fetch(oembedUrl, {
        signal: AbortSignal.timeout(4000),
        redirect: "manual",
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const rawJson = await readTextWithByteLimit(res, MAX_PREVIEW_OEMBED_BYTES);
        const json = JSON.parse(rawJson) as {
          title?: string;
          author_name?: string;
          thumbnail_url?: string;
        };
        const out: LinkPreviewData = {
          url: urlKey,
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

  const isFb = isFacebookUrl(urlKey);
  const fallbackGeneric: LinkPreviewData = {
    url: urlKey,
    provider: isFb ? "facebook" : "web",
    domain,
    title: isFb ? (isEn ? "Facebook post or video" : "منشور أو فيديو من فيسبوك") : domain,
    description: isFb
      ? isEn
        ? "Open link to preview this Facebook content safely."
        : "افتح الرابط لمعاينة المحتوى مباشرة على فيسبوك بأمان."
      : safeUrl.pathname !== "/"
        ? safeUrl.pathname
        : undefined,
  };

  try {
    const res = await fetch(urlKey, {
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

    const rawHtml = await readTextWithByteLimit(res, MAX_PREVIEW_HTML_BYTES);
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
      url: urlKey,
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
