import { describe, it, expect, afterEach } from "vitest";
import { renderHook, cleanup, act } from "@testing-library/react";

import { useTradeFilter } from "./useTradeFilter";
import type { Trade } from "../types/trade.types";

const trades: Trade[] = [
  {
    id: "1",
    symbol: "AAPL",
    quantity: 100,
    price: 150,
    side: "BUY",
    trader: "Trader A",
    book: "Book A",
    counterparty: "Bank A",
    tradeDate: "2026-11-27T10:00:00Z",
    status: "ACTIVE",
  },
  {
    id: "2",
    symbol: "TSLA",
    quantity: 200,
    price: 250,
    side: "SELL",
    trader: "Trader B",
    book: "Book B",
    counterparty: "Bank B",
    tradeDate: "2026-11-27T11:00:00Z",
    status: "CANCELLED",
  },
];

afterEach(cleanup);

describe("useTradeFilter", () => {
  it("should return all trades when no filters are applied", () => {
    const { result } = renderHook(() => useTradeFilter(trades));

    expect(result.current.filteredTrades).toEqual(trades);
  });

  it("should filter trades by symbol", () => {
    const { result } = renderHook(() => useTradeFilter(trades));

    act(() => {
      result.current.setFilters({
        search: "AAPL",
        side: "ALL",
        status: "ALL",
      });
    });

    expect(result.current.filteredTrades).toEqual([trades[0]]);
  });

  it("should support case-insensitive search", () => {
    const { result } = renderHook(() => useTradeFilter(trades));

    act(() => {
      result.current.setFilters({
        search: "aapl",
        side: "ALL",
        status: "ALL",
      });
    });

    expect(result.current.filteredTrades).toEqual([trades[0]]);
  });

  it("should filter trades by side", () => {
    const { result } = renderHook(() => useTradeFilter(trades));

    act(() => {
      result.current.setFilters({
        search: "",
        side: "SELL",
        status: "ALL",
      });
    });

    expect(result.current.filteredTrades).toEqual([trades[1]]);
  });

  it("should filter trades by status", () => {
    const { result } = renderHook(() => useTradeFilter(trades));

    act(() => {
      result.current.setFilters({
        search: "",
        side: "ALL",
        status: "CANCELLED",
      });
    });

    expect(result.current.filteredTrades).toEqual([trades[1]]);
  });

  it("should apply combined filters", () => {
    const { result } = renderHook(() => useTradeFilter(trades));

    act(() => {
      result.current.setFilters({
        search: "AAPL",
        side: "BUY",
        status: "ACTIVE",
      });
    });

    expect(result.current.filteredTrades).toEqual([trades[0]]);
  });

  it("should return empty array when no trades match", () => {
    const { result } = renderHook(() => useTradeFilter(trades));

    act(() => {
      result.current.setFilters({
        search: "UNKNOWN",
        side: "ALL",
        status: "ALL",
      });
    });

    expect(result.current.filteredTrades).toEqual([]);
  });

  it("should reset all filters when cleared", () => {
    const { result } = renderHook(() => useTradeFilter(trades));

    act(() => {
      result.current.setFilters({
        search: "AAPL",
        side: "BUY",
        status: "ACTIVE",
      });
    });

    act(() => {
      result.current.clearFilters();
    });

    expect(result.current.filters).toEqual({
      search: "",
      side: "ALL",
      status: "ALL",
    });

    expect(result.current.filteredTrades).toEqual(trades);
  });
});
