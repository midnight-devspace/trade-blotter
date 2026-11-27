import { describe, it, expect, afterEach } from "vitest";
import { renderHook, cleanup, act } from "@testing-library/react";

import { useTradeSort } from "./useTradeSort";
import type { Trade } from "../types/trade.types";

const trades: Trade[] = [
  {
    id: "1",
    symbol: "TSLA",
    quantity: 100,
    price: 250,
    side: "BUY",
    trader: "Trader A",
    book: "Book A",
    counterparty: "Bank A",
    tradeDate: "2026-11-27T10:00:00Z",
    status: "ACTIVE",
  },
  {
    id: "2",
    symbol: "AAPL",
    quantity: 20,
    price: 150,
    side: "SELL",
    trader: "Trader B",
    book: "Book B",
    counterparty: "Bank B",
    tradeDate: "2026-11-27T11:00:00Z",
    status: "CANCELLED",
  },
];

afterEach(cleanup);

describe("useTradeSort", () => {
  it("should sort by trade date descending by default", () => {
    const { result } = renderHook(() => useTradeSort(trades));

    expect(result.current.sortConfig).toEqual({
      field: "tradeDate",
      direction: "desc",
    });

    expect(result.current.sortedTrades).toEqual([trades[1], trades[0]]);
  });

  it("should sort a newly selected column in ascending order", () => {
    const { result } = renderHook(() => useTradeSort(trades));

    act(() => {
      result.current.sortBy("symbol");
    });

    expect(result.current.sortConfig).toEqual({
      field: "symbol",
      direction: "asc",
    });
  });

  it("should toggle sorting direction for the same column", () => {
    const { result } = renderHook(() => useTradeSort(trades));

    act(() => {
      result.current.sortBy("symbol");
    });

    act(() => {
      result.current.sortBy("symbol");
    });

    expect(result.current.sortConfig.direction).toBe("desc");

    expect(result.current.sortedTrades).toEqual([trades[0], trades[1]]);
  });

  it("should sort numeric values correctly", () => {
    const { result } = renderHook(() => useTradeSort(trades));

    act(() => {
      result.current.sortBy("quantity");
    });

    expect(result.current.sortedTrades.map((trade) => trade.quantity)).toEqual([
      20, 100,
    ]);
  });

  it("should sort string values alphabetically", () => {
    const { result } = renderHook(() => useTradeSort(trades));

    act(() => {
      result.current.sortBy("symbol");
    });

    expect(result.current.sortedTrades.map((trade) => trade.symbol)).toEqual([
      "AAPL",
      "TSLA",
    ]);
  });

  it("should not mutate the original trades array", () => {
    const originalTrades = trades.map((trade) => ({ ...trade }));
    const { result } = renderHook(() => useTradeSort(trades));

    act(() => {
      result.current.sortBy("quantity");
    });

    expect(trades).toEqual(originalTrades);
    expect(result.current.sortedTrades).not.toBe(trades);
  });

  it("should handle an empty trades array", () => {
    const { result } = renderHook(() => useTradeSort([]));

    expect(result.current.sortedTrades).toEqual([]);
  });
});
