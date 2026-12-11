import type { NewTransaction, Portfolio, Transaction } from "./models";

/**
 * Domain-facing persistence contract. Infrastructure adapters (SQLite today,
 * anything else later) implement this without leaking their storage details
 * into use cases.
 */
export interface PortfolioRepository {
  listPortfolios(): Promise<Portfolio[]>;
  createPortfolio(name: string): Promise<Portfolio>;
  deletePortfolio(id: number): Promise<void>;

  listTransactions(portfolioId: number): Promise<Transaction[]>;
  addTransaction(portfolioId: number, input: NewTransaction): Promise<Transaction>;
  deleteTransaction(portfolioId: number, transactionId: number): Promise<void>;
}
