import type { QuoteResolver as QuoteResolverPort } from "../../application/ports/market/Resolvers";
import type { ProviderHealth } from "../../application/ports/ProviderHealth";
import type { Fundamentals, Quote } from "../../domain/market/models";
import { isCryptoSymbol, isVixSymbol } from "../../domain/market/symbols";
import * as binance from "../providers/binance";
import * as fred from "../providers/fred";
import * as nasdaq from "../providers/nasdaq";
import * as stooq from "../providers/stooq";
import * as tradingview from "../providers/tradingview";
import * as yahoo from "../providers/yahoo";

const FALLBACK_PER_SYMBOL_CAP = 20;

type QuoteSources = {
  crypto: { quote(symbol: string): Promise<Quote> };
  vix: { quote(): Promise<Quote> };
  nasdaq: { quote(symbol: string): Promise<Quote> };
  yahoo: { quotes(symbols: string[]): Promise<Quote[]>; quoteFromChart(symbol: string): Promise<Quote> };
  stooq: { quote(symbol: string): Promise<Quote> };
  fundamentals: {
    scan(entries: Array<{ symbol: string; exchange: string | null }>): Promise<Map<string, Fundamentals>>;
  };
};

async function vixQuote(): Promise<Quote> {
  const points = await fred.series("VIXCLS", 5);
  if (points.length === 0) throw new Error("fred: no VIX data");
  const last = points[points.length - 1];
  const prev = points.length > 1 ? points[points.length - 2] : null;
  const price = last.value;
  const previousClose = prev?.value ?? null;
  const change = previousClose !== null ? price - previousClose : null;
  const changePercent = previousClose ? (change! / previousClose) * 100 : null;
  return {
    symbol: "^VIX",
    name: "CBOE Volatility Index",
    price,
    change,
    changePercent,
    open: null,
    high: null,
    low: null,
    previousClose,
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
    exchange: "CBOE",
    marketState: null,
    time: null,
    source: "fred",
  };
}

const defaultSources: QuoteSources = {
  crypto: binance,
  vix: { quote: vixQuote },
  nasdaq,
  yahoo,
  stooq,
  fundamentals: { scan: tradingview.scanFundamentals },
};

/**
 * Resolve quotes across every provider with the historical fallback policy:
 * crypto -> VIX -> Nasdaq (per symbol) -> Yahoo (batched) -> Yahoo chart ->
 * Stooq, then TradingView fundamentals enrichment. A symbol that fails
 * everywhere is simply omitted; the application layer can fall back to its
 * stale copy.
 */
export class QuoteResolver implements QuoteResolverPort {
  constructor(
    private readonly health: ProviderHealth,
    private readonly sources: QuoteSources = defaultSources
  ) {}

  async resolve(symbols: string[]): Promise<Map<string, Quote>> {
    const fetched = new Map<string, Quote>();
    let remaining = [...symbols];

    const cryptoSymbols = remaining.filter((s) => isCryptoSymbol(s));
    await this.collect(
      cryptoSymbols,
      (s) => this.health.track("binance", () => this.sources.crypto.quote(s)),
      fetched
    );
    remaining = remaining.filter((s) => !fetched.has(s));

    const vixSymbols = remaining.filter((s) => isVixSymbol(s));
    if (vixSymbols.length > 0) {
      await this.collect(
        vixSymbols,
        () => this.health.track("fred", () => this.sources.vix.quote()),
        fetched
      );
      remaining = remaining.filter((s) => !fetched.has(s));
    }

    await this.collect(
      remaining,
      (s) => this.health.track("nasdaq", () => this.sources.nasdaq.quote(s)),
      fetched
    );
    remaining = remaining.filter((s) => !fetched.has(s));

    if (remaining.length > 0) {
      try {
        const rows = await this.health.track("yahoo", () => this.sources.yahoo.quotes(remaining));
        for (const q of rows) fetched.set(q.symbol, q);
        remaining = remaining.filter((s) => !this.hasSymbol(fetched, s));
      } catch {
        // fall through to chart-based per-symbol fetch below
      }
    }

    const chartBatch = remaining.slice(0, FALLBACK_PER_SYMBOL_CAP);
    await this.collect(
      chartBatch,
      (s) => this.health.track("yahoo-chart", () => this.sources.yahoo.quoteFromChart(s)),
      fetched
    );
    remaining = remaining.filter((s) => !this.hasSymbol(fetched, s));

    const stooqBatch = remaining.slice(0, FALLBACK_PER_SYMBOL_CAP);
    await this.collect(
      stooqBatch,
      (s) => this.health.track("stooq", () => this.sources.stooq.quote(s)),
      fetched
    );

    // Fill gaps Nasdaq's quote endpoints don't cover (open, P/E, EPS, dividend
    // yield, beta, shares outstanding) from TradingView's public scanner API,
    // in one batched request for every quote that resolved an exchange.
    const needsFundamentals = [...fetched.values()].filter((q) => q.exchange && q.pe === null);
    if (needsFundamentals.length > 0) {
      try {
        const fundamentals = await this.health.track("tradingview", () =>
          this.sources.fundamentals.scan(
            needsFundamentals.map((q) => ({ symbol: q.symbol, exchange: q.exchange }))
          )
        );
        for (const q of needsFundamentals) {
          const f = fundamentals.get(q.symbol);
          if (!f) continue;
          q.open = q.open ?? f.open;
          q.pe = q.pe ?? f.pe;
          q.eps = q.eps ?? f.eps;
          q.dividendYield = q.dividendYield ?? f.dividendYield;
          q.beta = q.beta ?? f.beta;
          q.sharesOutstanding = q.sharesOutstanding ?? f.sharesOutstanding;
        }
      } catch {
        // best-effort enrichment only — never fails the quote request
      }
    }

    const out = new Map<string, Quote>();
    for (const requested of symbols) {
      const quote = this.findSymbol(fetched, requested);
      if (quote) out.set(requested, quote);
    }
    return out;
  }

  private async collect(
    symbols: string[],
    load: (symbol: string) => Promise<Quote>,
    fetched: Map<string, Quote>
  ): Promise<void> {
    if (symbols.length === 0) return;
    const results = await Promise.allSettled(symbols.map((s) => load(s)));
    results.forEach((result, index) => {
      if (result.status === "fulfilled") fetched.set(symbols[index], result.value);
    });
  }

  private findSymbol(map: Map<string, Quote>, symbol: string): Quote | undefined {
    const upper = symbol.toUpperCase();
    for (const [key, quote] of map) {
      if (key.toUpperCase() === upper || quote.symbol.toUpperCase() === upper) return quote;
    }
    return undefined;
  }

  private hasSymbol(map: Map<string, Quote>, symbol: string): boolean {
    return this.findSymbol(map, symbol) !== undefined;
  }
}
