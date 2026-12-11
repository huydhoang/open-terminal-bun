import { ValidationError } from "../../domain/errors";
import type { CryptoAsset, CryptoGlobalStats, OrderBook } from "../../domain/market/crypto";
import { isCryptoSymbol } from "../../domain/market/symbols";
import type { Cache } from "../ports/Cache";
import type {
  CryptoGlobalResolver,
  CryptoMarketsResolver,
  CryptoOrderBookResolver,
} from "../ports/market/Resolvers";

export class GetCryptoMarkets {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: CryptoMarketsResolver
  ) {}

  async execute(): Promise<CryptoAsset[]> {
    return this.cache.wrap("crypto:markets", 5_000, () => this.resolver.resolve());
  }
}

export class GetCryptoGlobal {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: CryptoGlobalResolver
  ) {}

  async execute(): Promise<CryptoGlobalStats> {
    return this.cache.wrap("crypto:global", 120_000, () => this.resolver.resolve());
  }
}

export class GetCryptoOrderBook {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: CryptoOrderBookResolver
  ) {}

  async execute(symbol: string): Promise<OrderBook> {
    if (!isCryptoSymbol(symbol)) {
      throw new ValidationError("unsupported crypto symbol");
    }
    return this.cache.wrap(`orderbook:${symbol}`, 5_000, () => this.resolver.resolve(symbol));
  }
}
