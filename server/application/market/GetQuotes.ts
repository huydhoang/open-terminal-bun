import type { Quote } from "../../domain/market/models";
import type { Cache } from "../ports/Cache";
import type { QuoteResolver } from "../ports/market/Resolvers";
import { QUOTE_TTL } from "./constants";

/**
 * Resolve quotes for a symbol list, reusing a per-symbol cache across every
 * caller (single quote widget, watchlist, screener, heatmap all share hits).
 * A symbol that fails everywhere still falls back to its last-known value
 * instead of failing the whole batch.
 */
export class GetQuotes {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: QuoteResolver
  ) {}

  async execute(symbols: string[]): Promise<Quote[]> {
    const fresh = new Map<string, Quote>();
    const missing: string[] = [];
    for (const sym of symbols) {
      const hit = this.cache.get<Quote>(`quote:${sym}`);
      if (hit) fresh.set(sym, hit);
      else missing.push(sym);
    }

    if (missing.length > 0) {
      const fetched = await this.resolver.resolve(missing);
      for (const [sym, quote] of fetched) {
        this.cache.store(`quote:${sym}`, quote, QUOTE_TTL);
      }
    }

    const out: Quote[] = [];
    for (const sym of symbols) {
      const quote =
        fresh.get(sym) ??
        this.cache.get<Quote>(`quote:${sym}`) ??
        this.cache.getStale<Quote>(`quote:${sym}`);
      if (quote) out.push(quote);
    }
    return out;
  }
}
