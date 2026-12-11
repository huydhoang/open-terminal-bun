import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { Database } from "bun:sqlite";
import { ConflictError, NotFoundError } from "../../domain/errors";
import type { NewTransaction, Portfolio, Transaction } from "../../domain/portfolio/models";
import type { PortfolioRepository } from "../../domain/portfolio/PortfolioRepository";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS portfolios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  portfolio_id INTEGER NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('BUY','SELL')),
  quantity REAL NOT NULL CHECK (quantity > 0),
  price REAL NOT NULL CHECK (price >= 0),
  executed_at TEXT NOT NULL
);
`;

function isUniqueViolation(err: unknown): boolean {
  const text = String(err);
  return text.includes("UNIQUE constraint failed") || (err as { code?: string })?.code === "SQLITE_CONSTRAINT_UNIQUE";
}

function isForeignKeyViolation(err: unknown): boolean {
  const text = String(err);
  return (
    text.includes("FOREIGN KEY constraint failed") ||
    (err as { code?: string })?.code === "SQLITE_CONSTRAINT_FOREIGNKEY"
  );
}

/**
 * Local SQLite adapter backed by Bun's built-in database engine. The database
 * file lives under DATA_DIR (default: <cwd>/data/terminal.db) so Docker can
 * mount a persistent volume over it.
 */
export class BunSqlitePortfolioRepository implements PortfolioRepository {
  private readonly db: Database;

  constructor(dataDir = process.env.DATA_DIR ?? join(process.cwd(), "data")) {
    mkdirSync(dataDir, { recursive: true });
    this.db = new Database(join(dataDir, "terminal.db"));
    this.db.run("PRAGMA journal_mode = WAL");
    this.db.run("PRAGMA foreign_keys = ON");
    this.db.run(SCHEMA);
    this.ensureDefaultPortfolio();
  }

  private ensureDefaultPortfolio(): void {
    const existing = this.db.prepare("SELECT id FROM portfolios LIMIT 1").get();
    if (!existing) this.db.prepare("INSERT INTO portfolios (name) VALUES (?)").run("Main");
  }

  async listPortfolios(): Promise<Portfolio[]> {
    return this.db.prepare("SELECT * FROM portfolios ORDER BY id").all() as Portfolio[];
  }

  async createPortfolio(name: string): Promise<Portfolio> {
    try {
      const row = this.db
        .prepare("INSERT INTO portfolios (name) VALUES (?) RETURNING id, name, created_at")
        .get(name) as Portfolio | null;
      if (row) return row;
      throw new Error("portfolio insert returned no row");
    } catch (err) {
      if (isUniqueViolation(err)) throw new ConflictError("portfolio name already exists");
      throw err;
    }
  }

  async deletePortfolio(id: number): Promise<void> {
    this.db.prepare("DELETE FROM portfolios WHERE id = ?").run(id);
  }

  async listTransactions(portfolioId: number): Promise<Transaction[]> {
    return this.db
      .prepare("SELECT * FROM transactions WHERE portfolio_id = ? ORDER BY executed_at DESC, id DESC")
      .all(portfolioId) as Transaction[];
  }

  async addTransaction(portfolioId: number, input: NewTransaction): Promise<Transaction> {
    try {
      const row = this.db
        .prepare(
          `INSERT INTO transactions (portfolio_id, symbol, side, quantity, price, executed_at)
           VALUES (?, ?, ?, ?, ?, ?)
           RETURNING *`
        )
        .get(portfolioId, input.symbol, input.side, input.quantity, input.price, input.executed_at) as
        | Transaction
        | null;
      if (row) return row;
      throw new Error("transaction insert returned no row");
    } catch (err) {
      if (isForeignKeyViolation(err)) throw new NotFoundError("portfolio not found");
      throw err;
    }
  }

  async deleteTransaction(portfolioId: number, transactionId: number): Promise<void> {
    this.db
      .prepare("DELETE FROM transactions WHERE id = ? AND portfolio_id = ?")
      .run(transactionId, portfolioId);
  }

  close(): void {
    this.db.close();
  }
}
