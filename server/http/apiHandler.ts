import { defineHandler, type H3Event } from "nitro";
import { getRequestIP } from "nitro/h3";
import { httpError, toHttpError } from "./errors";
import { FixedWindowRateLimiter } from "./rateLimit";

type ApiScope = "market" | "portfolio" | "ai";
type ApiHandler = (event: H3Event) => unknown | Promise<unknown>;

const LIMITS: Record<ApiScope, { windowMs: number; max: number }> = {
  market: { windowMs: 60_000, max: 600 },
  portfolio: { windowMs: 60_000, max: 240 },
  ai: { windowMs: 60_000, max: 10 },
};

const limiters: Record<ApiScope, FixedWindowRateLimiter> = {
  market: new FixedWindowRateLimiter(LIMITS.market.windowMs, LIMITS.market.max),
  portfolio: new FixedWindowRateLimiter(LIMITS.portfolio.windowMs, LIMITS.portfolio.max),
  ai: new FixedWindowRateLimiter(LIMITS.ai.windowMs, LIMITS.ai.max),
};

/** Wrap a route handler with per-IP rate limiting and consistent error mapping. */
export function apiHandler(scope: ApiScope, handler: ApiHandler) {
  return defineHandler(async (event) => {
    try {
      const ip =
        getRequestIP(event, { xForwardedFor: process.env.TRUST_PROXY === "1" }) ?? "local";
      const result = limiters[scope].check(ip);
      if (!result.allowed) {
        throw httpError(429, "rate limit exceeded, try again shortly", {
          "retry-after": String(result.retryAfter),
        });
      }
      return await handler(event);
    } catch (err) {
      throw toHttpError(err);
    }
  });
}
