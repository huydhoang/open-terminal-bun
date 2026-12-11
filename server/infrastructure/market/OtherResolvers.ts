import type {
  CryptoGlobalResolver,
  CryptoMarketsResolver,
  CryptoOrderBookResolver,
  EarningsCalendarResolver,
  EarningsHistoryResolver,
  EconCalendarResolver,
  InsiderResolver,
  MacroSeriesResolver,
  MarketScanResolver,
  NewsResolver,
  OptionsResolver,
  SearchResolver,
  ShortVolumeResolver,
} from "../../application/ports/market/Resolvers";
import type { ProviderHealth } from "../../application/ports/ProviderHealth";
import { UpstreamUnavailableError } from "../../domain/errors";
import type { EarningsCalendarEntry, EarningsSurprise, EconEvent } from "../../domain/market/calendar";
import type { CryptoAsset, CryptoGlobalStats, OrderBook } from "../../domain/market/crypto";
import type { InsiderTransaction, ShortVolumeRow } from "../../domain/market/filings";
import type { MarketRegion, MarketRow } from "../../domain/market/market-scan";
import type { SearchResult } from "../../domain/market/models";
import type { NewsItem } from "../../domain/market/news";
import type { OptionChain } from "../../domain/market/options";
import { dedupeNews } from "../../domain/market/news";
import * as binance from "../providers/binance";
import * as coingecko from "../providers/coingecko";
import * as ecb from "../providers/ecb";
import * as econcalendar from "../providers/econcalendar";
import * as finra from "../providers/finra";
import * as fred from "../providers/fred";
import * as nasdaq from "../providers/nasdaq";
import * as news from "../providers/news";
import * as secedgar from "../providers/secedgar";
import * as tradingview from "../providers/tradingview";
import * as yahoo from "../providers/yahoo";
import { firstSuccess } from "./fallback";

export class SearchResolverImpl implements SearchResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(query: string): Promise<SearchResult[]> {
    return firstSuccess(this.health, [
      ["tradingview", () => tradingview.search(query)],
      ["yahoo", () => yahoo.search(query)],
    ]);
  }
}

export class NewsResolverImpl implements NewsResolver {
  constructor(private readonly health: ProviderHealth) {}

  async resolve(symbol: string | null): Promise<NewsItem[]> {
    if (symbol) {
      const lists = await Promise.allSettled([
        this.health.track("yahoo-news", () => news.symbolNews(symbol)),
        this.health.track("google-news", () => news.topNews(symbol + " stock")),
      ]);
      const ok = lists.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      if (ok.length === 0) throw new UpstreamUnavailableError("all news sources failed");
      return dedupeNews(ok).slice(0, 40);
    }

    const lists = await Promise.allSettled([
      this.health.track("google-news", () => news.topNews("stock market")),
      this.health.track("google-news", () => news.topNews("federal reserve economy")),
    ]);
    const ok = lists.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    if (ok.length === 0) throw new UpstreamUnavailableError("all news sources failed");
    return dedupeNews(ok).slice(0, 40);
  }
}

export class OptionsResolverImpl implements OptionsResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(symbol: string, expiry?: string): Promise<OptionChain> {
    return firstSuccess(this.health, [
      ["nasdaq", () => nasdaq.optionChain(symbol, expiry)],
      ["yahoo", () => yahoo.options(symbol)],
    ]);
  }
}

export class CryptoMarketsResolverImpl implements CryptoMarketsResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(): Promise<CryptoAsset[]> {
    return firstSuccess(this.health, [
      ["coingecko", () => coingecko.markets(50)],
      ["binance", () => binance.markets()],
    ]);
  }
}

export class CryptoGlobalResolverImpl implements CryptoGlobalResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(): Promise<CryptoGlobalStats> {
    return firstSuccess(this.health, [["coingecko", () => coingecko.globalStats()]]);
  }
}

export class CryptoOrderBookResolverImpl implements CryptoOrderBookResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(symbol: string): Promise<OrderBook> {
    return firstSuccess(this.health, [["binance", () => binance.orderBook(symbol)]]);
  }
}

export class MacroSeriesResolverImpl implements MacroSeriesResolver {
  constructor(private readonly health: ProviderHealth) {}
  async usLatest(seriesId: string): Promise<number | null> {
    const point = await this.health.track("fred", () => fred.latest(seriesId));
    return point?.value ?? null;
  }
  async euLatest(flowRef: string, key: string): Promise<number | null> {
    const point = await this.health.track("ecb", () => ecb.latest(flowRef, key));
    return point?.value ?? null;
  }
}

export class MarketScanResolverImpl implements MarketScanResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(region: MarketRegion): Promise<MarketRow[]> {
    return this.health.track("tradingview", () =>
      region === "eu" ? tradingview.europeMarketScan(1500) : tradingview.marketScan(1500)
    );
  }
}

export class EconCalendarResolverImpl implements EconCalendarResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(): Promise<EconEvent[]> {
    return this.health.track("forexfactory", () => econcalendar.weeklyEvents());
  }
}

export class EarningsCalendarResolverImpl implements EarningsCalendarResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(symbols: string[]): Promise<EarningsCalendarEntry[]> {
    return this.health.track("tradingview", () => tradingview.earningsCalendar(symbols));
  }
}

export class EarningsHistoryResolverImpl implements EarningsHistoryResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(symbol: string): Promise<EarningsSurprise[]> {
    return this.health.track("nasdaq", () => nasdaq.earningsSurprise(symbol));
  }
}

export class ShortVolumeResolverImpl implements ShortVolumeResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolveDay(): Promise<Map<string, ShortVolumeRow>> {
    return this.health.track("finra", () => finra.latestDay());
  }
}

export class InsiderResolverImpl implements InsiderResolver {
  constructor(private readonly health: ProviderHealth) {}
  async resolve(symbol: string): Promise<InsiderTransaction[]> {
    return this.health.track("sec-edgar", () => secedgar.insiderTransactions(symbol));
  }
}
