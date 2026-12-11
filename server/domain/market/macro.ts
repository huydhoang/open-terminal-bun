export type MacroRegion = "us" | "eu";

export type SeriesPoint = {
  date: string;
  value: number;
};

export type MacroSnapshot = {
  yields: Array<{ tenor: string; value: number | null }>;
  vix: number | null;
  indexes: Array<{
    symbol: string;
    label: string;
    price: number | null;
    changePercent: number | null;
  }>;
  policyRate: number | null;
  inflation: number | null;
};
