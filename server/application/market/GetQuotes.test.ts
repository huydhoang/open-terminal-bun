import { describe, expect, it } from "bun:test";
import { MemoryCache } from "../../infrastructure/cache/MemoryCache";
import type { Quote } from "../../domain/market/models";
import type { QuoteResolver } from "../ports/market/Resolvers";
import { GetQuotes } from "./GetQuotes";

function quote(symbol: string): Quote {
  return {
    symbol,
    name: symbol,
    price: 100,
    change: 1,
    changePercent: 1,
    open: null,
    high: null,
    low: null,
    previousClose: 99,
    bid: null,
    ask: null,
    volume: null,
    avgVolume: null,
    marketCap: null,
    pe: null,
    eps: null,
    dividendYield: null,
    week52High: null,
    week52Low: null,
    beta: null,
    sharesOutstanding: null,
    currency: "USD",
    exchange: "NASDAQ",
    marketState: null,
    time: null,
    source: "test",
  };
}

describe("GetQuotes", () => {
  it("reuses cached quotes and only resolves misses", async () => {
    const cache = new MemoryCache();
    const calls: string[][] = [];
    const resolver: QuoteResolver = {
      async resolve(symbols) {
        calls.push(symbols);
        return new Map(symbols.map((symbol) => [symbol, quote(symbol)]));
      },
    };
    const useCase = new GetQuotes(cache, resolver);

    expect(await useCase.execute(["AAPL", "MSFT"])).toHaveLength(2);
    expect(await useCase.execute(["AAPL", "MSFT"])).toHaveLength(2);
    expect(calls).toEqual([["AAPL", "MSFT"]]);

    expect(await useCase.execute(["NVDA"])).toHaveLength(1);
    expect(calls[1]).toEqual(["NVDA"]);
  });

  it("falls back to stale quotes when every provider misses", async () => {
    const cache = new MemoryCache();
    cache.store("quote:OLD", quote("OLD"), 1);
    await new Promise((resolve) => setTimeout(resolve, 10));

    const resolver: QuoteResolver = { resolve: async () => new Map() };
    const result = await new GetQuotes(cache, resolver).execute(["OLD"]);
    expect(result.map((q) => q.symbol)).toEqual(["OLD"]);
  });
});
