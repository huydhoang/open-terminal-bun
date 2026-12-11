import { describe, expect, it } from "bun:test";
import { FixedWindowRateLimiter } from "./rateLimit";

describe("FixedWindowRateLimiter", () => {
  it("allows requests under the limit and blocks over it", () => {
    const limiter = new FixedWindowRateLimiter(60_000, 2);
    expect(limiter.check("1.1.1.1").allowed).toBe(true);
    expect(limiter.check("1.1.1.1").allowed).toBe(true);
    const blocked = limiter.check("1.1.1.1");
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) expect(blocked.retryAfter).toBeGreaterThan(0);
  });

  it("keys buckets by caller", () => {
    const limiter = new FixedWindowRateLimiter(60_000, 1);
    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.check("a").allowed).toBe(false);
    expect(limiter.check("b").allowed).toBe(true);
  });

  it("sweeps expired entries out so the map does not grow unbounded", () => {
    const limiter = new FixedWindowRateLimiter(1_000, 10);
    for (let i = 0; i < 50; i++) limiter.check(`10.0.0.${i}`);
    expect(limiter.size).toBe(50);
    limiter.sweep(Date.now() + 2_000);
    expect(limiter.size).toBe(0);
  });
});
