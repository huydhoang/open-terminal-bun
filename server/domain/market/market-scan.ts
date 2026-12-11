export type MarketRegion = "us" | "eu";

export type MarketRow = {
  symbol: string;
  name: string;
  price: number | null;
  changePercent: number | null;
  volume: number | null;
  marketCap: number | null;
  sector: string;
  exchange: string;
  country?: string;
  /** Currency marketCap is denominated in (Europe scans only). */
  currency?: string;
};
