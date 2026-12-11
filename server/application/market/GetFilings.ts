import type { InsiderTransaction, ShortVolumeQuote } from "../../domain/market/filings";
import type { Cache } from "../ports/Cache";
import type { InsiderResolver, ShortVolumeResolver } from "../ports/market/Resolvers";

export class GetShortVolume {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: ShortVolumeResolver
  ) {}

  async execute(symbol: string): Promise<ShortVolumeQuote | null> {
    const day = await this.cache.wrap("finra-shortvol-day", 6 * 3_600_000, () =>
      this.resolver.resolveDay()
    );
    const row = day.get(symbol);
    if (!row) return null;
    return {
      ...row,
      shortVolumePercent: row.totalVolume > 0 ? (row.shortVolume / row.totalVolume) * 100 : 0,
    };
  }
}

export class GetInsiderTransactions {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: InsiderResolver
  ) {}

  async execute(symbol: string): Promise<InsiderTransaction[]> {
    return this.cache.wrap(`insider:${symbol}`, 3_600_000, () => this.resolver.resolve(symbol));
  }
}
