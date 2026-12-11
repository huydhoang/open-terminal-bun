import type { EarningsHistoryRow } from "../../domain/market/calendar";
import { annotateEarningsHistory } from "../../domain/market/earnings";
import type { Cache } from "../ports/Cache";
import type { EarningsHistoryResolver, HistoryResolver } from "../ports/market/Resolvers";

export class GetEarningsHistory {
  constructor(
    private readonly cache: Cache,
    private readonly surprises: EarningsHistoryResolver,
    private readonly history: HistoryResolver
  ) {}

  async execute(symbol: string): Promise<EarningsHistoryRow[]> {
    return this.cache.wrap(`earnings-history:${symbol}`, 3_600_000, async () => {
      const [rows, candles] = await Promise.all([
        this.surprises.resolve(symbol),
        this.history.resolve(symbol, "1Y"),
      ]);
      return annotateEarningsHistory(rows, candles);
    });
  }
}
