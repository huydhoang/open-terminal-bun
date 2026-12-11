export type ProviderStat = {
  name: string;
  ok: number;
  failed: number;
  lastLatencyMs: number | null;
  avgLatencyMs: number | null;
  lastError: string | null;
  lastSuccess: string | null;
};

/** Observability port implemented by the infrastructure health tracker. */
export interface ProviderHealth {
  track<T>(provider: string, fn: () => Promise<T>): Promise<T>;
  snapshot(): ProviderStat[];
}
