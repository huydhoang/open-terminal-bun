/**
 * Application-facing cache contract. The in-memory implementation also keeps
 * a bounded stale copy so a provider outage can fall back to last-known data.
 */
export interface Cache {
  get<T>(key: string): T | undefined;
  getStale<T>(key: string): T | undefined;
  /** Store as both fresh and stale. */
  store(key: string, value: unknown, ttlMs: number): void;
  /** Cache-aside with stale fallback on loader failure. */
  wrap<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T>;
}
