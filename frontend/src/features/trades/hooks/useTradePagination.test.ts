import { describe, it, expect, afterEach } from "vitest";
import { renderHook, cleanup, act } from "@testing-library/react";

import { useTradePagination } from "./useTradePagination";
import type { Trade } from "../types/trade.types";

const trades: Trade[] = Array.from({ length: 120 }, (_, index) => ({
  id: String(index + 1),
  symbol: "AAPL",
  quantity: 100,
  price: 150,
  side: "BUY",
  trader: "Trader A",
  book: "Book A",
  counterparty: "Bank A",
  tradeDate: "2026-11-27T10:00:00Z",
  status: "ACTIVE",
}));

afterEach(cleanup);

describe("useTradePagination", () => {
  it("should start on the first page", () => {
    const { result } = renderHook(() => useTradePagination(trades));

    expect(result.current.currentPage).toBe(1);
  });

  it("should return 50 records per page", () => {
    const { result } = renderHook(() => useTradePagination(trades));

    expect(result.current.pageSize).toBe(50);
    expect(result.current.paginatedTrades).toEqual(trades.slice(0, 50));
  });

  it("should calculate total pages correctly", () => {
    const { result } = renderHook(() => useTradePagination(trades));

    expect(result.current.totalRecords).toBe(120);
    expect(result.current.totalPages).toBe(3);
  });

  it("should navigate to the second page", () => {
    const { result } = renderHook(() => useTradePagination(trades));

    act(() => {
      result.current.goToPage(2);
    });

    expect(result.current.currentPage).toBe(2);
    expect(result.current.paginatedTrades).toEqual(trades.slice(50, 100));
  });

  it("should return remaining records on the last page", () => {
    const { result } = renderHook(() => useTradePagination(trades));

    act(() => {
      result.current.goToPage(3);
    });

    expect(result.current.paginatedTrades).toEqual(trades.slice(100, 120));
  });

  it("should prevent navigation outside valid pages", () => {
    const { result } = renderHook(() => useTradePagination(trades));

    act(() => {
      result.current.goToPage(100);
    });

    expect(result.current.currentPage).toBe(3);

    act(() => {
      result.current.goToPage(0);
    });

    expect(result.current.currentPage).toBe(1);
  });

  it("should reset pagination to the first page", () => {
    const { result } = renderHook(() => useTradePagination(trades));

    act(() => {
      result.current.goToPage(3);
    });

    act(() => {
      result.current.resetPage();
    });

    expect(result.current.currentPage).toBe(1);
  });

  it("should handle an empty dataset", () => {
    const { result } = renderHook(() => useTradePagination([]));

    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(1);
    expect(result.current.totalRecords).toBe(0);
    expect(result.current.paginatedTrades).toEqual([]);
  });

  it("should adjust the current page when records decrease", () => {
    const { result, rerender } = renderHook(
      ({ data }) => useTradePagination(data),
      {
        initialProps: { data: trades },
      },
    );

    act(() => {
      result.current.goToPage(3);
    });

    rerender({ data: trades.slice(0, 60) });

    expect(result.current.currentPage).toBe(2);
    expect(result.current.totalPages).toBe(2);
    expect(result.current.paginatedTrades).toEqual(trades.slice(50, 60));
  });
});
