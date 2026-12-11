import type { HistoryResolver as HistoryResolverPort } from "../../application/ports/market/Resolvers";
import type { ProviderHealth } from "../../application/ports/ProviderHealth";
import type { Candle } from "../../domain/market/models";
import { isCryptoSymbol, isVixSymbol } from "../../domain/market/symbols";
import { VIX_RANGE_POINTS, yahooRange } from "../../domain/market/ranges";
import * as binance from "../providers/binance";
import * as fred from "../providers/fred";
import * as nasdaq from "../providers/nasdaq";
import * as stooq from "../providers/stooq";
import * as yahoo from "../providers/yahoo";
import { firstSuccess } from "./fallback";

type HistorySources = {
  crypto: { history(symbol: string, range: string): Promise<Candle[]> };
  fred: { series(seriesId: string, lastN: number): Promise<Array<{ date: string; value: number }>> };
  nasdaq: { history(symbol: string, range: string): Promise<Candle[]> };
  yahoo: { history(symbol: string, range: string, interval: string): Promise<Candle[]> };
  stooq: { history(symbol: string): Promise<Candle[]> };
};

const defaultSources: HistorySources = { crypto: binance, fred, nasdaq, yahoo, stooq };

async function vixHistory(
  rangeKey: string,
  provider: { series(seriesId: string, lastN: number): Promise<Array<{ date: string; value: number }>> }
): Promise<Candle[]> {
  const n = VIX_RANGE_POINTS[rangeKey] ?? 130;
  const points = await provider.series("VIXCLS", n);
  return points.map((p) => {
    const time = Math.floor(new Date(p.date + "T00:00:00Z").getTime() / 1000);
    return { time, open: p.value, high: p.value, low: p.value, close: p.value, volume: 0 };
  });
}

export class HistoryResolver implements HistoryResolverPort {
  constructor(
    private readonly health: ProviderHealth,
    private readonly sources: HistorySources = defaultSources
  ) {}

  async resolve(symbol: string, range: string): Promise<Candle[]> {
    if (isCryptoSymbol(symbol)) {
      return this.health.track("binance", () => this.sources.crypto.history(symbol, range));
    }
    if (isVixSymbol(symbol)) {
      return this.health.track("fred", () => vixHistory(range, this.sources.fred));
    }
    const yahooWindow = yahooRange(range);
    return firstSuccess(this.health, [
      ["nasdaq", () => this.sources.nasdaq.history(symbol, range)],
      ["yahoo", () => this.sources.yahoo.history(symbol, yahooWindow.range, yahooWindow.interval)],
      ["stooq", () => this.sources.stooq.history(symbol)],
    ]);
  }
}
