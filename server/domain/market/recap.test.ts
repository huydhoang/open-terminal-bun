import { describe, expect, it } from "bun:test";
import type { MarketRow } from "./market-scan";
import { buildRecapRows, buildRecapSummary } from "./recap";

const rows: MarketRow[] = [
  { symbol: "A", name: "Alpha", price: 10, changePercent: 5, volume: 100, marketCap: 10_000_000_000, sector: "Tech", exchange: "NASDAQ" },
  { symbol: "B", name: "Beta", price: 20, changePercent: 2, volume: 100, marketCap: 10_000_000_000, sector: "Tech", exchange: "NASDAQ" },
  { symbol: "C", name: "Gamma", price: 30, changePercent: -3, volume: 100, marketCap: 10_000_000_000, sector: "Finance", exchange: "NYSE" },
  { symbol: "D", name: "Delta", price: 40, changePercent: null, volume: 100, marketCap: 10_000_000_000, sector: "Finance", exchange: "NYSE" },
];

describe("recap domain", () => {
  it("ranks gainers, losers and sector averages", () => {
    const { gainers, losers, sectors } = buildRecapRows(rows);
    expect(gainers.map((r) => r.symbol)).toEqual(["A", "B", "C"]);
    expect(losers.map((r) => r.symbol)).toEqual(["C", "B", "A"]);
    expect(sectors).toEqual([
      { sector: "Tech", avgChangePercent: 3.5 },
      { sector: "Finance", avgChangePercent: -3 },
    ]);
  });

  it("builds a narrative from the stats", () => {
    const summary = buildRecapSummary({
      indexes: [
        { symbol: "SPY", label: "S&P 500", changePercent: 1.2 },
        { symbol: "QQQ", label: "Nasdaq 100", changePercent: 2.1 },
        { symbol: "DIA", label: "Dow", changePercent: 0.4 },
      ],
      bestSector: { sector: "Tech", avgChangePercent: 3.5 },
      worstSector: { sector: "Finance", avgChangePercent: -3 },
      gainers: rows.slice(0, 1),
      losers: rows.slice(2, 3),
      vix: 18.2,
    });
    expect(summary).toContain("trading higher");
    expect(summary).toContain("Tech is leading");
    expect(summary).toContain("Alpha paces advancers");
    expect(summary).toContain("VIX volatility index is at 18.20");
  });
});
