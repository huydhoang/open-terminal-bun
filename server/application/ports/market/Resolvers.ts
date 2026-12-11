import type { Candle, Quote, SearchResult } from "../../../domain/market/models";
import type { NewsItem } from "../../../domain/market/news";
import type { CryptoAsset, CryptoGlobalStats, OrderBook } from "../../../domain/market/crypto";
import type { OptionChain } from "../../../domain/market/options";
import type { MarketRegion, MarketRow } from "../../../domain/market/market-scan";
import type {
  EarningsCalendarEntry,
  EarningsSurprise,
  EconEvent,
} from "../../../domain/market/calendar";
import type { InsiderTransaction, ShortVolumeRow } from "../../../domain/market/filings";

/**
 * Ports for market data acquisition. Infrastructure implements the provider
 * fallback chains behind these small interfaces; use cases only orchestrate
 * caching, shaping and business rules.
 */
export interface QuoteResolver {
  /** Returns a map keyed by the requested symbol. Unresolved symbols are omitted. */
  resolve(symbols: string[]): Promise<Map<string, Quote>>;
}

export interface HistoryResolver {
  resolve(symbol: string, range: string): Promise<Candle[]>;
}

export interface SearchResolver {
  resolve(query: string): Promise<SearchResult[]>;
}

export interface NewsResolver {
  resolve(symbol: string | null): Promise<NewsItem[]>;
}

export interface OptionsResolver {
  resolve(symbol: string, expiry?: string): Promise<OptionChain>;
}

export interface CryptoMarketsResolver {
  resolve(): Promise<CryptoAsset[]>;
}

export interface CryptoGlobalResolver {
  resolve(): Promise<CryptoGlobalStats>;
}

export interface CryptoOrderBookResolver {
  resolve(symbol: string): Promise<OrderBook>;
}

export interface MacroSeriesResolver {
  usLatest(seriesId: string): Promise<number | null>;
  euLatest(flowRef: string, key: string): Promise<number | null>;
}

export interface MarketScanResolver {
  resolve(region: MarketRegion): Promise<MarketRow[]>;
}

export interface EconCalendarResolver {
  resolve(): Promise<EconEvent[]>;
}

export interface EarningsCalendarResolver {
  resolve(symbols: string[]): Promise<EarningsCalendarEntry[]>;
}

export interface EarningsHistoryResolver {
  resolve(symbol: string): Promise<EarningsSurprise[]>;
}

export interface ShortVolumeResolver {
  resolveDay(): Promise<Map<string, ShortVolumeRow>>;
}

export interface InsiderResolver {
  resolve(symbol: string): Promise<InsiderTransaction[]>;
}
