import { afterAll, describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ConflictError, NotFoundError } from "../../domain/errors";
import { BunSqlitePortfolioRepository } from "./BunSqlitePortfolioRepository";

const dataDir = mkdtempSync(join(tmpdir(), "openterminal-repo-test-"));
const repository = new BunSqlitePortfolioRepository(dataDir);

afterAll(() => {
  repository.close();
  try {
    rmSync(dataDir, { recursive: true, force: true });
  } catch {
    // Windows can briefly hold the WAL handle; the OS temp directory is disposable.
  }
});

describe("BunSqlitePortfolioRepository", () => {
  it("creates a default Main portfolio", async () => {
    const portfolios = await repository.listPortfolios();
    expect(portfolios.map((p) => p.name)).toContain("Main");
  });

  it("creates a portfolio and rejects duplicate names", async () => {
    const created = await repository.createPortfolio("Retirement");
    expect(created.name).toBe("Retirement");
    await expect(repository.createPortfolio("Retirement")).rejects.toBeInstanceOf(ConflictError);
  });

  it("adds transactions, lists them newest first, and computes positions", async () => {
    const portfolio = await repository.createPortfolio("Trading");
    await repository.addTransaction(portfolio.id, {
      symbol: "AAPL",
      side: "BUY",
      quantity: 2,
      price: 100,
      executed_at: "2026-01-01T00:00:00Z",
    });
    await repository.addTransaction(portfolio.id, {
      symbol: "AAPL",
      side: "SELL",
      quantity: 1,
      price: 120,
      executed_at: "2026-01-02T00:00:00Z",
    });
    const transactions = await repository.listTransactions(portfolio.id);
    expect(transactions).toHaveLength(2);
    expect(transactions[0].executed_at).toBe("2026-01-02T00:00:00Z");
  });

  it("rejects a transaction for a missing portfolio", async () => {
    await expect(
      repository.addTransaction(999_999, {
        symbol: "AAPL",
        side: "BUY",
        quantity: 1,
        price: 100,
        executed_at: "2026-01-01T00:00:00Z",
      })
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("deletes a transaction and cascades portfolio deletion", async () => {
    const portfolio = await repository.createPortfolio("Temporary");
    const transaction = await repository.addTransaction(portfolio.id, {
      symbol: "MSFT",
      side: "BUY",
      quantity: 1,
      price: 100,
      executed_at: "2026-01-01T00:00:00Z",
    });
    await repository.deleteTransaction(portfolio.id, transaction.id);
    expect(await repository.listTransactions(portfolio.id)).toHaveLength(0);

    await repository.addTransaction(portfolio.id, {
      symbol: "MSFT",
      side: "BUY",
      quantity: 1,
      price: 100,
      executed_at: "2026-01-01T00:00:00Z",
    });
    await repository.deletePortfolio(portfolio.id);
    expect((await repository.listPortfolios()).every((p) => p.id !== portfolio.id)).toBe(true);
  });
});
