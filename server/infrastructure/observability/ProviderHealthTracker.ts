import type { ProviderHealth, ProviderStat } from "../../application/ports/ProviderHealth";

export class ProviderHealthTracker implements ProviderHealth {
  private readonly stats = new Map<string, ProviderStat>();

  private get(provider: string): ProviderStat {
    let stat = this.stats.get(provider);
    if (!stat) {
      stat = {
        name: provider,
        ok: 0,
        failed: 0,
        lastLatencyMs: null,
        avgLatencyMs: null,
        lastError: null,
        lastSuccess: null,
      };
      this.stats.set(provider, stat);
    }
    return stat;
  }

  async track<T>(provider: string, fn: () => Promise<T>): Promise<T> {
    const stat = this.get(provider);
    const started = Date.now();
    try {
      const result = await fn();
      const ms = Date.now() - started;
      stat.ok++;
      stat.lastLatencyMs = ms;
      stat.avgLatencyMs =
        stat.avgLatencyMs === null ? ms : Math.round(stat.avgLatencyMs * 0.8 + ms * 0.2);
      stat.lastSuccess = new Date().toISOString();
      return result;
    } catch (err) {
      stat.failed++;
      stat.lastError = err instanceof Error ? err.message : String(err);
      throw err;
    }
  }

  snapshot(): ProviderStat[] {
    return [...this.stats.values()].map((stat) => ({ ...stat }));
  }
}
