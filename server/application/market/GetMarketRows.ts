import type { MarketRegion, MarketRow } from "../../domain/market/market-scan";
import type { Cache } from "../ports/Cache";
import type { MacroSeriesResolver, MarketScanResolver } from "../ports/market/Resolvers";
import { EU_FX_SERIES } from "./constants";

export class GetMarketRows {
  constructor(
    private readonly cache: Cache,
    private readonly scan: MarketScanResolver,
    private readonly series: MacroSeriesResolver
  ) {}

  async execute(region: MarketRegion): Promise<MarketRow[]> {
    if (region === "eu") {
      return this.cache.wrap("marketscan:eu", 5_000, async () => {
        const [rows, fx] = await Promise.all([this.scan.resolve("eu"), this.eurFxRates()]);
        return rows.map((row) => {
          const rate = row.currency ? fx[row.currency] : undefined;
          return rate && row.marketCap ? { ...row, marketCap: row.marketCap / rate } : row;
        });
      });
    }
    return this.cache.wrap("marketscan:us", 3_000, () => this.scan.resolve("us"));
  }

  private async eurFxRates(): Promise<Record<string, number>> {
    const rates: Record<string, number> = { EUR: 1 };
    const entries = await Promise.all(
      Object.entries(EU_FX_SERIES).map(async ([currency, series]) => {
        const value = await this.cache
          .wrap(`ecb:fx:${currency}`, 3_600_000, () => this.series.euLatest(series.flowRef, series.key))
          .catch(() => null);
        return [currency, value] as const;
      })
    );
    for (const [currency, rate] of entries) if (rate) rates[currency] = rate;
    return rates;
  }
}
