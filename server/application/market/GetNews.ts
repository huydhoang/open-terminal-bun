import type { NewsItem } from "../../domain/market/news";
import type { Cache } from "../ports/Cache";
import type { NewsResolver } from "../ports/market/Resolvers";
import { NEWS_TTL } from "./constants";

export class GetNews {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: NewsResolver
  ) {}

  async execute(symbol: string | null): Promise<NewsItem[]> {
    return this.cache.wrap(`news:${symbol ?? "top"}`, NEWS_TTL, () => this.resolver.resolve(symbol));
  }
}
