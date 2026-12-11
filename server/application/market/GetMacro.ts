import { UpstreamUnavailableError } from "../../domain/errors";
import type { MacroRegion, MacroSnapshot } from "../../domain/market/macro";
import type { Cache } from "../ports/Cache";
import type { MacroSeriesResolver } from "../ports/market/Resolvers";
import {
  EU_INFLATION,
  EU_INDEX_PROXIES,
  EU_POLICY_RATE,
  EU_YIELD_SERIES,
  INDEX_PROXIES,
  YIELD_SERIES,
} from "./constants";
import { GetQuotes } from "./GetQuotes";

export class GetMacro {
  constructor(
    private readonly cache: Cache,
    private readonly series: MacroSeriesResolver,
    private readonly quotes: GetQuotes
  ) {}

  async execute(region: MacroRegion): Promise<MacroSnapshot> {
    if (region === "eu") return this.eu();
    return this.us();
  }

  private async us(): Promise<MacroSnapshot> {
    const [yieldResults, vix, quotes] = await Promise.all([
      Promise.allSettled(
        YIELD_SERIES.map((s) =>
          this.cache.wrap(`fred:${s.id}`, 300_000, () => this.series.usLatest(s.id))
        )
      ),
      this.cache
        .wrap("fred:VIXCLS", 300_000, () => this.series.usLatest("VIXCLS"))
        .catch(() => null),
      this.quotes.execute(Object.keys(INDEX_PROXIES)),
    ]);

    const yields = YIELD_SERIES.map((s, i) => {
      const result = yieldResults[i];
      return {
        tenor: s.tenor,
        value: result.status === "fulfilled" ? result.value ?? null : null,
      };
    }).filter((y) => y.value !== null);

    const indexes = quotes.map((q) => ({
      symbol: q.symbol,
      label: INDEX_PROXIES[q.symbol] ?? q.symbol,
      price: q.price,
      changePercent: q.changePercent,
    }));

    if (yields.length === 0 && indexes.length === 0) {
      throw new UpstreamUnavailableError("no macro data from any provider");
    }
    return { yields, vix: vix ?? null, indexes, policyRate: null, inflation: null };
  }

  private async eu(): Promise<MacroSnapshot> {
    const [yieldResults, policyRate, inflation, quotes] = await Promise.all([
      Promise.allSettled(
        EU_YIELD_SERIES.map((s) =>
          this.cache.wrap(`ecb:${s.key}`, 300_000, () => this.series.euLatest(s.flowRef, s.key))
        )
      ),
      this.cache
        .wrap(`ecb:${EU_POLICY_RATE.key}`, 300_000, () =>
          this.series.euLatest(EU_POLICY_RATE.flowRef, EU_POLICY_RATE.key)
        )
        .catch(() => null),
      this.cache
        .wrap(`ecb:${EU_INFLATION.key}`, 300_000, () =>
          this.series.euLatest(EU_INFLATION.flowRef, EU_INFLATION.key)
        )
        .catch(() => null),
      this.quotes.execute(Object.keys(EU_INDEX_PROXIES)),
    ]);

    const yields = EU_YIELD_SERIES.map((s, i) => {
      const result = yieldResults[i];
      return {
        tenor: s.tenor,
        value: result.status === "fulfilled" ? result.value ?? null : null,
      };
    }).filter((y) => y.value !== null);

    const indexes = quotes.map((q) => ({
      symbol: q.symbol,
      label: EU_INDEX_PROXIES[q.symbol] ?? q.symbol,
      price: q.price,
      changePercent: q.changePercent,
    }));

    if (yields.length === 0 && indexes.length === 0) {
      throw new UpstreamUnavailableError("no EU macro data from any provider");
    }
    return {
      yields,
      vix: null,
      indexes,
      policyRate: policyRate ?? null,
      inflation: inflation ?? null,
    };
  }
}
