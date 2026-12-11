export type Portfolio = {
  id: number;
  name: string;
  created_at: string;
};

type TransactionSide = "BUY" | "SELL";

export type Transaction = {
  id: number;
  portfolio_id: number;
  symbol: string;
  side: TransactionSide;
  quantity: number;
  price: number;
  executed_at: string;
};

export type NewTransaction = {
  symbol: string;
  side: TransactionSide;
  quantity: number;
  price: number;
  executed_at: string;
};

export type Position = {
  symbol: string;
  quantity: number;
  avgCost: number;
  realizedPnl: number;
};
