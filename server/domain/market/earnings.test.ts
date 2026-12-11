import { describe, expect, it } from "bun:test";
import type { EarningsSurprise } from "./calendar";
import { annotateEarningsHistory } from "./earnings";
import type { Candle } from "./models";

const day = 86_400;

function candle(time: number, close: number): Candle {
  return { time, open: close, high: close, low: close, close, volume: 0 };
}

describe("annotateEarningsHistory", () => {
  it("returns the next trading day's percentage move", () => {
    const surprises: EarningsSurprise[] = [
      { fiscalQtrEnd: "Q1", dateReported: 10 * day, eps: 1, consensusForecast: 0.9, surprisePercent: 10 },
    ];
    const candles = [candle(10 * day, 100), candle(11 * day, 110)];
    expect(annotateEarningsHistory(surprises, candles)[0].dayAfterChangePercent).toBeCloseTo(10);
  });

  it("returns null when there is no following candle", () => {
    const surprises: EarningsSurprise[] = [
      { fiscalQtrEnd: "Q1", dateReported: 10 * day, eps: 1, consensusForecast: 0.9, surprisePercent: 10 },
    ];
    expect(annotateEarningsHistory(surprises, [candle(10 * day, 100)])[0].dayAfterChangePercent).toBeNull();
  });
});
