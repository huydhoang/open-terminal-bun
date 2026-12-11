import type { OptionChain } from "../../domain/market/options";
import type { Cache } from "../ports/Cache";
import type { OptionsResolver } from "../ports/market/Resolvers";

export class GetOptionChain {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: OptionsResolver
  ) {}

  async execute(symbol: string, expiry?: string): Promise<OptionChain> {
    return this.cache.wrap(`options:${symbol}:${expiry ?? "front"}`, 60_000, () =>
      this.resolver.resolve(symbol, expiry)
    );
  }
}
