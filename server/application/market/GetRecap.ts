import {
  buildRecapRows,
  buildRecapSummary,
  type MarketRecap,
} from "../../domain/market/recap";
import type { Cache } from "../ports/Cache";
import type { MacroSeriesResolver } from "../ports/market/Resolvers";
import { INDEX_PROXIES } from "./constants";
import { GetMarketRows } from "./GetMarketRows";
import { GetNews } from "./GetNews";
import { GetQuotes } from "./GetQuotes";

export class GetRecap {
  constructor(
    private readonly cache: Cache,
    private readonly series: MacroSeriesResolver,
    private readonly quotes: GetQuotes,
    private readonly marketRows: GetMarketRows,
    private readonly news: GetNews
  ) {}

  async execute(): Promise<MarketRecap> {
    return this.cache.wrap("recap:full", 15_000, async () => {
      const [quotes, vix, rows, headlines] = await Promise.all([
        this.quotes.execute(Object.keys(INDEX_PROXIES)),
        this.cache
          .wrap("fred:VIXCLS", 300_000, () => this.series.usLatest("VIXCLS"))
          .catch(() => null),
        this.marketRows.execute("us"),
        this.news.execute(null),
      ]);

      const indexes = quotes.map((q) => ({
        symbol: q.symbol,
        label: INDEX_PROXIES[q.symbol] ?? q.symbol,
        price: q.price,
        changePercent: q.changePercent,
      }));

      const { gainers, losers, sectors, bestSector, worstSector } = buildRecapRows(rows);
      const summary = buildRecapSummary({
        indexes,
        bestSector,
        worstSector,
        gainers,
        losers,
        vix: vix ?? null,
      });

      return {
        summary,
        updatedAt: new Date().toISOString(),
        indexes,
        vix: vix ?? null,
        gainers,
        losers,
        sectors: sectors.slice(0, 3).concat(sectors.length > 3 ? sectors.slice(-3) : []),
        news: headlines.slice(0, 6),
      };
    });
  }
}
