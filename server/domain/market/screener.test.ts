import { describe, expect, it } from "bun:test";
import type { MarketRow } from "./market-scan";
import { filterMarketRows, sortMarketRows } from "./screener";

const rows: MarketRow[] = [
  { symbol: "A", name: "Alpha", price: 10, changePercent: 2, volume: 100, marketCap: 1_000, sector: "Tech", exchange: "NASDAQ" },
  { symbol: "B", name: "Beta", price: 20, changePercent: -1, volume: 300, marketCap: 3_000, sector: "Finance", exchange: "NYSE" },
  { symbol: "C", name: "Gamma", price: 30, changePercent: null, volume: 200, marketCap: null, sector: "Tech", exchange: "NYSE" },
];

describe("screener domain", () => {
  it("filters by sector", () => {
    expect(filterMarketRows(rows, { sector: "Tech" }).map((r) => r.symbol)).toEqual(["A", "C"]);
  });

  it("filters by market cap and volume, treating missing values as zero", () => {
    expect(filterMarketRows(rows, { marketCapMin: 500 })).toHaveLength(2);
    expect(filterMarketRows(rows, { volumeMin: 250 }).map((r) => r.symbol)).toEqual(["B"]);
  });

  it("filters a change range", () => {
    expect(filterMarketRows(rows, { changeMin: 0 }).map((r) => r.symbol)).toEqual(["A"]);
    expect(filterMarketRows(rows, { changeMax: 0 }).map((r) => r.symbol)).toEqual(["B"]);
  });

  it("sorts numeric columns in either direction", () => {
    expect(sortMarketRows(rows, { key: "volume", dir: "desc" }).map((r) => r.symbol)).toEqual(["B", "C", "A"]);
    expect(sortMarketRows(rows, { key: "marketCap", dir: "asc" }).map((r) => r.symbol)).toEqual(["C", "A", "B"]);
  });

  it("leaves non-numeric sort keys in scan order", () => {
    expect(sortMarketRows(rows, { key: "name", dir: "asc" }).map((r) => r.symbol)).toEqual(["A", "B", "C"]);
  });
});
