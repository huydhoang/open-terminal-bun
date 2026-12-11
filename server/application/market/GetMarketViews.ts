import type { MarketRow } from "../../domain/market/market-scan";
import {
  filterMarketRows,
  sortMarketRows,
  type ScreenerFilters,
  type ScreenerSort,
} from "../../domain/market/screener";
import { GetMarketRows } from "./GetMarketRows";

export class GetHeatmap {
  constructor(private readonly rows: GetMarketRows) {}

  async execute(region: "us" | "eu"): Promise<MarketRow[]> {
    const rows = await this.rows.execute(region);
    return rows.filter((r) => r.marketCap).slice(0, 150);
  }
}

export class GetScreener {
  constructor(private readonly rows: GetMarketRows) {}

  async execute(region: "us" | "eu", filters: ScreenerFilters, sort: ScreenerSort): Promise<MarketRow[]> {
    const rows = await this.rows.execute(region);
    return sortMarketRows(filterMarketRows(rows, filters), sort).slice(0, 500);
  }
}

export class GetSectors {
  constructor(private readonly rows: GetMarketRows) {}

  async execute(region: "us" | "eu"): Promise<string[]> {
    const rows = await this.rows.execute(region);
    return [...new Set(rows.map((r) => r.sector))].sort();
  }
}
