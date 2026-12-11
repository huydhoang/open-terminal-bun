import { afterEach, describe, expect, it } from "bun:test";
import { europeMarketScan } from "./tradingview";

const originalFetch = globalThis.fetch;

function rowsFor(url: string): unknown[] | null {
  if (url.includes("/uk/scan")) {
    return [{ s: "LSE:HSBA", d: ["HSBC Holdings Plc", 850, 1.2, 300_000_000_000, "Finance", 1000, "GBP"] }];
  }
  if (url.includes("/germany/scan")) {
    return [{ s: "XETR:SAP", d: ["SAP SE", 183, -2.5, 213_000_000_000, "Technology Services", 700, "EUR"] }];
  }
  if (url.includes("/switzerland/scan")) return null;
  return [];
}

function mockFetch() {
  const calls: string[] = [];
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    calls.push(url);
    const rows = rowsFor(url);
    if (rows === null) return new Response(null, { status: 502 });
    return new Response(JSON.stringify({ data: rows }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }) as unknown as typeof fetch;
  return calls;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("europeMarketScan", () => {
  it("queries every configured European market and merges the results", async () => {
    const calls = mockFetch();
    const rows = await europeMarketScan();
    expect(calls.length).toBe(9);
    expect(rows.map((r) => r.symbol).sort()).toEqual(["HSBA", "SAP"]);
  });

  it("sorts merged rows by market cap descending", async () => {
    mockFetch();
    const rows = await europeMarketScan();
    expect(rows[0].symbol).toBe("HSBA");
    expect(rows[1].symbol).toBe("SAP");
  });

  it("tags each row with its country and fundamental currency", async () => {
    mockFetch();
    const rows = await europeMarketScan();
    expect(rows.find((r) => r.symbol === "SAP")).toMatchObject({
      country: "Germany",
      currency: "EUR",
      exchange: "XETR",
    });
  });

  it("keeps rows from healthy markets when one market fails", async () => {
    mockFetch();
    const rows = await europeMarketScan();
    expect(rows.length).toBe(2);
  });
});
