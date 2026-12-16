export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSec: number;
};

export type RateLimitPolicy = {
  bucket: string;
  limit: number;
  windowMs: number;
};

export const RATE_LIMIT_POLICIES = {
  linkPreview: { bucket: "link-preview", limit: 30, windowMs: 60_000 },
  ai: { bucket: "ai-actions", limit: 20, windowMs: 60_000 },
  language: { bucket: "language-studio", limit: 24, windowMs: 60_000 },
} as const satisfies Record<string, RateLimitPolicy>;

const MAX_TRACKED_KEYS = 2000;

export class SlidingWindowRateLimiter {
  private readonly windows = new Map<string, number[]>();

  consume(policy: RateLimitPolicy, clientKey: string, now: number = Date.now()): RateLimitResult {
    const safeClient = clientKey.trim() || "anonymous";
    const mapKey = `${policy.bucket}:${safeClient}`;
    const cutoff = now - policy.windowMs;
    const existing = this.windows.get(mapKey) ?? [];
    const active = existing.filter((ts) => ts > cutoff);

    if (active.length >= policy.limit) {
      this.windows.set(mapKey, active);
      const oldestTs = active[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldestTs + policy.windowMs - now) / 1000));
      return {
        allowed: false,
        limit: policy.limit,
        remaining: 0,
        retryAfterSec,
      };
    }

    active.push(now);
    this.windows.delete(mapKey);
    this.windows.set(mapKey, active);
    this.pruneIfOversized(now, policy.windowMs);

    return {
      allowed: true,
      limit: policy.limit,
      remaining: Math.max(0, policy.limit - active.length),
      retryAfterSec: 0,
    };
  }

  private pruneIfOversized(now: number, defaultWindowMs: number) {
    if (this.windows.size <= MAX_TRACKED_KEYS) return;
    const cutoff = now - defaultWindowMs;
    for (const [key, timestamps] of this.windows.entries()) {
      const active = timestamps.filter((ts) => ts > cutoff);
      if (active.length === 0) {
        this.windows.delete(key);
      }
      if (this.windows.size <= MAX_TRACKED_KEYS) return;
    }
    while (this.windows.size > MAX_TRACKED_KEYS) {
      const oldestKey = this.windows.keys().next().value;
      if (!oldestKey) break;
      this.windows.delete(oldestKey);
    }
  }
}

export const sharedRateLimiter = new SlidingWindowRateLimiter();

export function extractClientIp(headers: Headers): string {
  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "anonymous";
}

export async function getServerFnClientIp(): Promise<string> {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    const req = getRequest();
    if (req?.headers) {
      return extractClientIp(req.headers);
    }
  } catch {
    /* Request context may be unavailable in non-HTTP calls */
  }
  return "anonymous";
}

export function formatRateLimitMessage(locale: "ar" | "en", retryAfterSec: number): string {
  return locale === "en"
    ? `Too many requests. Please try again in ${retryAfterSec} seconds.`
    : `تم إرسال طلبات كثيرة خلال وقت قصير. يرجى المحاولة بعد ${retryAfterSec} ثانية.`;
}
