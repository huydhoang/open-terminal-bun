import type { Position, Transaction } from "./models";

/** Aggregated positions with average cost and realized PnL (average-cost method). */
export function computePositions(transactions: Transaction[]): Position[] {
  const positions = new Map<string, { qty: number; avgCost: number; realizedPnl: number }>();

  // Positions are order-dependent (average cost + realized PnL), so never trust
  // a caller's list order — replay the ledger chronologically.
  const ordered = [...transactions].sort(
    (a, b) => a.executed_at.localeCompare(b.executed_at) || a.id - b.id
  );

  for (const tx of ordered) {
    let p = positions.get(tx.symbol);
    if (!p) {
      p = { qty: 0, avgCost: 0, realizedPnl: 0 };
      positions.set(tx.symbol, p);
    }
    if (tx.side === "BUY") {
      const totalCost = p.avgCost * p.qty + tx.price * tx.quantity;
      p.qty += tx.quantity;
      p.avgCost = p.qty > 0 ? totalCost / p.qty : 0;
    } else {
      const sold = Math.min(tx.quantity, p.qty);
      p.realizedPnl += (tx.price - p.avgCost) * sold;
      p.qty -= sold;
      if (p.qty === 0) p.avgCost = 0;
    }
  }

  return [...positions.entries()]
    .filter(([, p]) => p.qty > 0 || p.realizedPnl !== 0)
    .map(([symbol, p]) => ({
      symbol,
      quantity: p.qty,
      avgCost: p.avgCost,
      realizedPnl: p.realizedPnl,
    }));
}
