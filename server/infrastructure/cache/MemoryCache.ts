import type { Cache } from "../../application/ports/Cache";

type Entry = { value: unknown; expires: number };

// Caps the number of distinct keys each cache can hold. Keys are derived from
// caller-controlled input (symbols, search queries, etc.), so without a cap a
// caller could grow these maps without bound.
const MAX_STORE_ENTRIES = 1000;
const MAX_STALE_ENTRIES = 1000;

function evictLru<V>(map: Map<string, V>, max: number): void {
  while (map.size > max) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
}

export class MemoryCache implements Cache {
  private readonly freshStore = new Map<string, Entry>();
  private readonly staleStore = new Map<string, unknown>();

  get<T>(key: string): T | undefined {
    const entry = this.freshStore.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expires) {
      this.freshStore.delete(key);
      return undefined;
    }
    // Re-insert to mark as most-recently-used.
    this.freshStore.delete(key);
    this.freshStore.set(key, entry);
    return entry.value as T;
  }

  set(key: string, value: unknown, ttlMs: number): void {
    this.freshStore.delete(key);
    this.freshStore.set(key, { value, expires: Date.now() + ttlMs });
    evictLru(this.freshStore, MAX_STORE_ENTRIES);
  }

  getStale<T>(key: string): T | undefined {
    if (!this.staleStore.has(key)) return undefined;
    const value = this.staleStore.get(key) as T;
    this.staleStore.delete(key);
    this.staleStore.set(key, value);
    return value;
  }

  private setStale(key: string, value: unknown): void {
    this.staleStore.delete(key);
    this.staleStore.set(key, value);
    evictLru(this.staleStore, MAX_STALE_ENTRIES);
  }

  store(key: string, value: unknown, ttlMs: number): void {
    this.set(key, value, ttlMs);
    this.setStale(key, value);
  }

  async wrap<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
    const hit = this.get<T>(key);
    if (hit !== undefined) return hit;
    try {
      const value = await loader();
      this.store(key, value, ttlMs);
      return value;
    } catch (err) {
      const stale = this.getStale<T>(key);
      if (stale !== undefined) return stale;
      throw err;
    }
  }
}
