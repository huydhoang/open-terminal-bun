import { describe, expect, it } from "bun:test";
import { MemoryCache } from "./MemoryCache";

describe("MemoryCache", () => {
  it("stores and retrieves values within the TTL", () => {
    const cache = new MemoryCache();
    cache.set("k1", 42, 1000);
    expect(cache.get("k1")).toBe(42);
  });

  it("expires values after the TTL", async () => {
    const cache = new MemoryCache();
    cache.set("k2", "x", 1);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(cache.get("k2")).toBeUndefined();
  });

  it("serves stale data when the loader fails after a prior success", async () => {
    const cache = new MemoryCache();
    let calls = 0;
    const loader = async () => {
      calls++;
      if (calls === 1) return "fresh";
      throw new Error("provider down");
    };
    expect(await cache.wrap("k3", 1, loader)).toBe("fresh");
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(await cache.wrap("k3", 1, loader)).toBe("fresh");
    expect(calls).toBe(2);
  });

  it("propagates errors when no stale data exists", async () => {
    const cache = new MemoryCache();
    await expect(
      cache.wrap("k4", 1000, async () => Promise.reject(new Error("boom")))
    ).rejects.toThrow("boom");
  });

  it("evicts the oldest entries once the cache exceeds its max size", () => {
    const cache = new MemoryCache();
    for (let i = 0; i < 1001; i++) cache.set(`flood-${i}`, i, 60_000);
    expect(cache.get("flood-0")).toBeUndefined();
    expect(cache.get("flood-1000")).toBe(1000);
  });
});
