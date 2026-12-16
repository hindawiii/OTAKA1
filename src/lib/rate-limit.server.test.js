import { describe, expect, it } from "bun:test";
import {
  extractClientIp,
  formatRateLimitMessage,
  SlidingWindowRateLimiter,
} from "./rate-limit.server";

describe("SlidingWindowRateLimiter", () => {
  it("allows requests within the window and blocks when limit is exceeded", () => {
    const limiter = new SlidingWindowRateLimiter();
    const policy = { bucket: "test", limit: 3, windowMs: 10_000 };

    expect(limiter.consume(policy, "1.2.3.4", 1_000)).toEqual({
      allowed: true,
      limit: 3,
      remaining: 2,
      retryAfterSec: 0,
    });
    expect(limiter.consume(policy, "1.2.3.4", 2_000).remaining).toBe(1);
    expect(limiter.consume(policy, "1.2.3.4", 3_000).remaining).toBe(0);

    const blocked = limiter.consume(policy, "1.2.3.4", 4_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSec).toBe(7);
  });

  it("recovers quota once timestamps slide outside the window", () => {
    const limiter = new SlidingWindowRateLimiter();
    const policy = { bucket: "test-slide", limit: 2, windowMs: 5_000 };

    expect(limiter.consume(policy, "9.9.9.9", 1_000).allowed).toBe(true);
    expect(limiter.consume(policy, "9.9.9.9", 3_000).allowed).toBe(true);
    expect(limiter.consume(policy, "9.9.9.9", 4_000).allowed).toBe(false);

    // At 6001ms, timestamp 1000ms has exited the 5000ms sliding window
    const next = limiter.consume(policy, "9.9.9.9", 6_001);
    expect(next.allowed).toBe(true);
    expect(next.remaining).toBe(0);
  });

  it("isolates buckets and client IPs independently", () => {
    const limiter = new SlidingWindowRateLimiter();
    const policyA = { bucket: "a", limit: 1, windowMs: 10_000 };
    const policyB = { bucket: "b", limit: 1, windowMs: 10_000 };

    expect(limiter.consume(policyA, "10.0.0.1", 100).allowed).toBe(true);
    expect(limiter.consume(policyA, "10.0.0.1", 200).allowed).toBe(false);
    expect(limiter.consume(policyA, "10.0.0.2", 200).allowed).toBe(true);
    expect(limiter.consume(policyB, "10.0.0.1", 200).allowed).toBe(true);
  });

  it("extracts client IP cleanly and formats bilingual messages", () => {
    const h = new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" });
    expect(extractClientIp(h)).toBe("203.0.113.5");
    expect(extractClientIp(new Headers())).toBe("anonymous");
    expect(formatRateLimitMessage("en", 5)).toContain("5 seconds");
    expect(formatRateLimitMessage("ar", 5)).toContain("5 ثانية");
  });
});
