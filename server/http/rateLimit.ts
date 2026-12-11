type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfter: number };

/**
 * Minimal in-memory fixed-window limiter — good enough for a single-process,
 * local installation. Protects the paid AI endpoint and bounds the
 * multi-provider fan-out behind the market endpoints.
 */
export class FixedWindowRateLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly windowMs: number,
    private readonly max: number
  ) {}

  check(key: string): RateLimitResult {
    const now = Date.now();
    const entry = this.hits.get(key);

    if (!entry || now > entry.resetAt) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      this.maybeSweep(now);
      return { allowed: true };
    }

    if (entry.count >= this.max) {
      return { allowed: false, retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
    }

    entry.count += 1;
    return { allowed: true };
  }

  /** Drop expired entries; exposed for tests. */
  sweep(now = Date.now()): void {
    for (const [key, entry] of this.hits) {
      if (now > entry.resetAt) this.hits.delete(key);
    }
  }

  get size(): number {
    return this.hits.size;
  }

  private maybeSweep(now: number): void {
    if (this.hits.size > 10_000) this.sweep(now);
  }
}
