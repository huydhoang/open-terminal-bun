import type { MarketRow } from "./market-scan";
import type { NewsItem } from "./news";

type RecapIndex = {
  symbol: string;
  label: string;
  price: number | null;
  changePercent: number | null;
};

type RecapSector = {
  sector: string;
  avgChangePercent: number;
};

export type MarketRecap = {
  summary: string;
  updatedAt: string;
  indexes: RecapIndex[];
  vix: number | null;
  gainers: MarketRow[];
  losers: MarketRow[];
  sectors: RecapSector[];
  news: NewsItem[];
};

function pct(n: number | null | undefined): string {
  if (n === null || n === undefined) return "flat";
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
}

/** Build the templated end-of-day-style narrative from the recap stats. */
export function buildRecapSummary(d: {
  indexes: Array<{ symbol: string; label: string; changePercent: number | null }>;
  bestSector?: RecapSector;
  worstSector?: RecapSector;
  gainers: MarketRow[];
  losers: MarketRow[];
  vix: number | null;
}): string {
  const spy = d.indexes.find((i) => i.symbol === "SPY");
  const qqq = d.indexes.find((i) => i.symbol === "QQQ");
  const dia = d.indexes.find((i) => i.symbol === "DIA");
  const spyChange = spy?.changePercent ?? 0;
  const dir = spyChange > 0.15 ? "trading higher" : spyChange < -0.15 ? "trading lower" : "little changed";

  const parts: string[] = [];
  parts.push(
    `US stocks are ${dir}, with the S&P 500 ${pct(spy?.changePercent)}, the Nasdaq 100 ${pct(
      qqq?.changePercent
    )} and the Dow ${pct(dia?.changePercent)}.`
  );
  if (d.bestSector && d.worstSector && d.bestSector.sector !== d.worstSector.sector) {
    parts.push(
      `${d.bestSector.sector} is leading sector performance (${pct(
        d.bestSector.avgChangePercent
      )}), while ${d.worstSector.sector} lags (${pct(d.worstSector.avgChangePercent)}).`
    );
  }
  if (d.gainers[0] && d.losers[0]) {
    parts.push(
      `${d.gainers[0].name} paces advancers, up ${pct(d.gainers[0].changePercent)}, while ${
        d.losers[0].name
      } is the biggest decliner, down ${pct(d.losers[0].changePercent)}.`
    );
  }
  if (d.vix !== null) {
    parts.push(`The VIX volatility index is at ${d.vix.toFixed(2)}.`);
  }
  return parts.join(" ");
}

/** Rank the market scan into the pieces the recap widget needs. */
export function buildRecapRows(rows: MarketRow[]): {
  gainers: MarketRow[];
  losers: MarketRow[];
  sectors: RecapSector[];
  bestSector?: RecapSector;
  worstSector?: RecapSector;
} {
  const ranked = rows.filter((r) => (r.marketCap ?? 0) > 2_000_000_000 && r.changePercent !== null);
  const gainers = [...ranked].sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0)).slice(0, 5);
  const losers = [...ranked].sort((a, b) => (a.changePercent ?? 0) - (b.changePercent ?? 0)).slice(0, 5);

  const sectorMap = new Map<string, { sum: number; count: number }>();
  for (const r of rows) {
    if (r.changePercent === null || !r.sector) continue;
    const cur = sectorMap.get(r.sector) ?? { sum: 0, count: 0 };
    cur.sum += r.changePercent;
    cur.count += 1;
    sectorMap.set(r.sector, cur);
  }
  const sectors = [...sectorMap.entries()]
    .map(([sector, { sum, count }]) => ({ sector, avgChangePercent: sum / count }))
    .sort((a, b) => b.avgChangePercent - a.avgChangePercent);

  return { gainers, losers, sectors, bestSector: sectors[0], worstSector: sectors[sectors.length - 1] };
}
