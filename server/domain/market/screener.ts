import type { MarketRow } from "./market-scan";

export type ScreenerFilters = {
  sector?: string;
  marketCapMin?: number;
  changeMin?: number;
  changeMax?: number;
  volumeMin?: number;
};

export type ScreenerSort = {
  key: keyof MarketRow;
  dir: "asc" | "desc";
};

const NUMERIC_SORT_KEYS: ReadonlySet<keyof MarketRow> = new Set([
  "price",
  "changePercent",
  "volume",
  "marketCap",
]);

/** Filter the market scan rows with the screener's query parameters. */
export function filterMarketRows(rows: MarketRow[], filters: ScreenerFilters): MarketRow[] {
  return rows.filter((r) => {
    if (filters.sector && r.sector !== filters.sector) return false;
    if (filters.marketCapMin !== undefined && (r.marketCap ?? 0) < filters.marketCapMin) return false;
    if (filters.changeMin !== undefined && (r.changePercent ?? -Infinity) < filters.changeMin) return false;
    if (filters.changeMax !== undefined && (r.changePercent ?? Infinity) > filters.changeMax) return false;
    if (filters.volumeMin !== undefined && (r.volume ?? 0) < filters.volumeMin) return false;
    return true;
  });
}

/** Sort by a numeric column when one is requested; leave the scan order otherwise. */
export function sortMarketRows(rows: MarketRow[], sort: ScreenerSort): MarketRow[] {
  if (!NUMERIC_SORT_KEYS.has(sort.key)) return [...rows];
  const dir = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const av = (a[sort.key] as number | null) ?? -Infinity;
    const bv = (b[sort.key] as number | null) ?? -Infinity;
    return (av < bv ? -1 : av > bv ? 1 : 0) * dir;
  });
}
