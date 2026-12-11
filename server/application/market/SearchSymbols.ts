import type { SearchResult } from "../../domain/market/models";
import type { Cache } from "../ports/Cache";
import type { SearchResolver } from "../ports/market/Resolvers";

export class SearchSymbols {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: SearchResolver
  ) {}

  async execute(query: string): Promise<SearchResult[]> {
    const q = query.trim();
    if (!q) return [];
    return this.cache.wrap(`search:${q.toLowerCase()}`, 300_000, () => this.resolver.resolve(q));
  }
}
