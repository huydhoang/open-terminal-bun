import type { ProviderHealth } from "../../application/ports/ProviderHealth";

/** Try each provider in order, recording latency/health for each attempt. */
export async function firstSuccess<T>(
  health: ProviderHealth,
  attempts: Array<[string, () => Promise<T>]>
): Promise<T> {
  let lastError: unknown = new Error("no providers configured");
  for (const [name, fn] of attempts) {
    try {
      return await health.track(name, fn);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}
