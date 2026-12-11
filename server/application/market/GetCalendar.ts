import { ValidationError } from "../../domain/errors";
import type { EarningsCalendarEntry, EconEvent } from "../../domain/market/calendar";
import type { Cache } from "../ports/Cache";
import type {
  EarningsCalendarResolver,
  EconCalendarResolver,
} from "../ports/market/Resolvers";

export class GetEconCalendar {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: EconCalendarResolver
  ) {}

  async execute(): Promise<EconEvent[]> {
    return this.cache.wrap("econ-calendar", 900_000, () => this.resolver.resolve());
  }
}

export class GetEarningsCalendar {
  constructor(
    private readonly cache: Cache,
    private readonly resolver: EarningsCalendarResolver
  ) {}

  async execute(symbols: string[]): Promise<EarningsCalendarEntry[]> {
    const unique = [...new Set(symbols)];
    if (unique.length === 0) throw new ValidationError("symbols required");
    return this.cache.wrap(`calendar:${unique.join(",")}`, 3_600_000, () =>
      this.resolver.resolve(unique)
    );
  }
}
