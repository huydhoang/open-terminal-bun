import { describe, expect, it } from "bun:test";
import type { Transaction } from "./models";
import { computePositions } from "./computePositions";

function tx(
  id: number,
  symbol: string,
  side: "BUY" | "SELL",
  quantity: number,
  price: number
): Transaction {
  return {
    id,
    portfolio_id: 1,
    symbol,
    side,
    quantity,
    price,
    executed_at: `2026-01-0${id}T00:00:00Z`,
  };
}

describe("computePositions", () => {
  it("averages the cost of multiple buys", () => {
    const positions = computePositions([
      tx(1, "AAPL", "BUY", 10, 100),
      tx(2, "AAPL", "BUY", 10, 120),
    ]);
    expect(positions).toEqual([{ symbol: "AAPL", quantity: 20, avgCost: 110, realizedPnl: 0 }]);
  });

  it("realizes PnL on a partial sell and keeps the average cost", () => {
    const positions = computePositions([
      tx(1, "MSFT", "BUY", 10, 100),
      tx(2, "MSFT", "SELL", 4, 150),
    ]);
    expect(positions[0].quantity).toBe(6);
    expect(positions[0].avgCost).toBe(100);
    expect(positions[0].realizedPnl).toBe(200);
  });

  it("never sells more than the held quantity", () => {
    const positions = computePositions([
      tx(1, "TSLA", "BUY", 2, 100),
      tx(2, "TSLA", "SELL", 5, 150),
    ]);
    expect(positions[0]).toEqual({ symbol: "TSLA", quantity: 0, avgCost: 0, realizedPnl: 100 });
  });

  it("keeps closed positions that realized a profit or loss", () => {
    const positions = computePositions([
      tx(1, "NVDA", "BUY", 1, 100),
      tx(2, "NVDA", "SELL", 1, 120),
    ]);
    expect(positions).toEqual([{ symbol: "NVDA", quantity: 0, avgCost: 0, realizedPnl: 20 }]);
  });

  it("replays a reverse-ordered ledger chronologically", () => {
    const positions = computePositions([
      tx(2, "AMD", "SELL", 1, 150),
      tx(1, "AMD", "BUY", 2, 100),
    ]);
    expect(positions).toEqual([{ symbol: "AMD", quantity: 1, avgCost: 100, realizedPnl: 50 }]);
  });
});
