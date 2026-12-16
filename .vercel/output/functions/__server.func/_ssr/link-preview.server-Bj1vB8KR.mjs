import { isIP } from "node:net";
function parseYouTubeId(rawUrl) {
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
function isFacebookUrl(rawUrl) {
  try {
    const host = new URL(rawUrl).hostname.replace(/^www\./, "").toLowerCase();
    return host === "facebook.com" || host === "m.facebook.com" || host === "fb.watch" || host === "fb.com";
  } catch {
    return false;
  }
}
const PREVIEW_CACHE = /* @__PURE__ */ new Map();
const CACHE_TTL_MS = 15 * 60 * 1e3;
const MAX_CACHE_SIZE = 180;
function isPrivateOrBlockedHost(hostname) {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || host === "metadata.google.internal") {
    return true;
  }
  const ipType = isIP(host);
  if (ipType === 4) {
    const parts = host.split(".").map((n) => Number(n));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127 || a === 169 && b === 254 || a === 172 && b >= 16 && b <= 31 || a === 192 && b === 168 || a === 100 && b >= 64 && b <= 127) {
      return true;
    }
  } else if (ipType === 6) {
    if (host === "::1" || host === "::" || host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd")) {
      return true;
    }
  }
  return false;
}
function validateExternalPreviewUrl(rawUrl) {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  let parsed;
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
function decodeHtmlEntities(input) {
  return input.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim();
}
function readMetaTag(html, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']{1,500})["']`,
      "i"
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']{1,500})["'][^>]+(?:property|name)=["']${escaped}["']`,
      "i"
    )
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return decodeHtmlEntities(m[1]);
  }
  return void 0;
}
function sanitizeImageUrl(candidate, baseUrl) {
  if (!candidate) return void 0;
  try {
    const resolved = new URL(candidate, baseUrl);
    if ((resolved.protocol === "http:" || resolved.protocol === "https:") && !isPrivateOrBlockedHost(resolved.hostname)) {
      return resolved.toString();
    }
    return void 0;
  } catch {
    return void 0;
  }
}
function setCachedPreview(key, data) {
  if (PREVIEW_CACHE.size >= MAX_CACHE_SIZE) {
    const oldest = PREVIEW_CACHE.keys().next().value;
    if (oldest) PREVIEW_CACHE.delete(oldest);
  }
  PREVIEW_CACHE.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, data });
}
async function resolveLinkPreview(rawUrl) {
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
    const fallbackYt = {
      url: cacheKey,
      provider: "youtube",
      domain: "youtube.com",
      youtubeId: ytId,
      title: "مقطع فيديو من يوتيوب",
      image: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`
    };
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${ytId}`
      )}&format=json`;
      const res = await fetch(oembedUrl, {
        signal: AbortSignal.timeout(4e3),
        headers: { Accept: "application/json" }
      });
      if (res.ok) {
        const json = await res.json();
        const out = {
          url: cacheKey,
          provider: "youtube",
          domain: "youtube.com",
          youtubeId: ytId,
          title: json.title?.trim() || fallbackYt.title,
          author: json.author_name?.trim(),
          image: sanitizeImageUrl(json.thumbnail_url, safeUrl) || fallbackYt.image
        };
        setCachedPreview(cacheKey, out);
        return out;
      }
    } catch {
    }
    setCachedPreview(cacheKey, fallbackYt);
    return fallbackYt;
  }
  const isFb = isFacebookUrl(cacheKey);
  const fallbackGeneric = {
    url: cacheKey,
    provider: isFb ? "facebook" : "web",
    domain,
    title: isFb ? "منشور أو فيديو من فيسبوك" : domain,
    description: isFb ? "افتح الرابط لمعاينة المحتوى مباشرة على فيسبوك بأمان." : safeUrl.pathname !== "/" ? safeUrl.pathname : void 0
  };
  try {
    const res = await fetch(cacheKey, {
      signal: AbortSignal.timeout(4500),
      redirect: "manual",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; OTAKALinkPreview/1.0)",
        Accept: "text/html,application/xhtml+xml"
      }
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
    const rawHtml = (await res.text()).slice(0, 12e4);
    const titleTagMatch = rawHtml.match(/<title[^>]*>([^<]{1,300})<\/title>/i);
    const ogTitle = readMetaTag(rawHtml, "og:title") || readMetaTag(rawHtml, "twitter:title");
    const ogDesc = readMetaTag(rawHtml, "og:description") || readMetaTag(rawHtml, "description");
    const ogImg = sanitizeImageUrl(
      readMetaTag(rawHtml, "og:image") || readMetaTag(rawHtml, "twitter:image"),
      safeUrl
    );
    const ogSite = readMetaTag(rawHtml, "og:site_name");
    const title = ogTitle || (titleTagMatch?.[1] ? decodeHtmlEntities(titleTagMatch[1]) : "") || fallbackGeneric.title;
    const out = {
      url: cacheKey,
      provider: isFb ? "facebook" : "web",
      domain: ogSite || domain,
      title: isFb && /log\s*in|sign\s*up|facebook/i.test(title) && title.length < 28 ? fallbackGeneric.title : title,
      description: ogDesc || fallbackGeneric.description,
      image: ogImg
    };
    setCachedPreview(cacheKey, out);
    return out;
  } catch {
    setCachedPreview(cacheKey, fallbackGeneric);
    return fallbackGeneric;
  }
}
export {
  resolveLinkPreview,
  validateExternalPreviewUrl
};
