export type CryptoAsset = {
  id: string;
  symbol: string;
  name: string;
  price: number;
  changePercent24h: number | null;
  marketCap: number | null;
  volume24h: number | null;
  rank: number | null;
  sparkline: number[];
};

export type CryptoGlobalStats = {
  totalMarketCap: number;
  btcDominance: number;
  ethDominance: number;
};

export type OrderBook = {
  bids: [string, string][];
  asks: [string, string][];
};
