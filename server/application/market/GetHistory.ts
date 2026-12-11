import { UpstreamUnavailableError } from "../../domain/errors";
import type { Candle } from "../../domain/market/models";
import type { Cache } from "../ports/Cache";
import type { HistoryResolver } from "../ports/market/Resolvers";
import { HISTORY_TTL } from "./constants";

export class GetHistory {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: HistoryResolver
  ) {}

  async execute(symbol: string, range: string): Promise<Candle[]> {
    const data = await this.cache.wrap(`history:${symbol}:${range}`, HISTORY_TTL, () =>
      this.resolver.resolve(symbol, range)
    );
    if (!Array.isArray(data) || data.length === 0) {
      throw new UpstreamUnavailableError("empty history from all providers");
    }
    return data;
  }
}
