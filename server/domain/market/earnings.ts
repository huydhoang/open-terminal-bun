import type { EarningsHistoryRow, EarningsSurprise } from "./calendar";
import type { Candle } from "./models";

/** Add the next-trading-day move after each earnings release. */
export function annotateEarningsHistory(
  surprises: EarningsSurprise[],
  candles: Candle[]
): EarningsHistoryRow[] {
  const sorted = [...candles].sort((a, b) => a.time - b.time);
  // Nearest trading-day close on/after a given date, and the close of the
  // trading day right after that — the "day after earnings" move.
  const closeOnOrAfter = (unixSeconds: number) => {
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].time >= unixSeconds - 3 * 86_400) return i;
    }
    return -1;
  };

  return surprises.map((s) => {
    const idx = closeOnOrAfter(s.dateReported);
    const dayAfterChangePercent =
      idx >= 0 && idx + 1 < sorted.length
        ? ((sorted[idx + 1].close - sorted[idx].close) / sorted[idx].close) * 100
        : null;
    return { ...s, dayAfterChangePercent };
  });
}
