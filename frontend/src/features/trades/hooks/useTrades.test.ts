import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { renderHook, waitFor, act, cleanup } from "@testing-library/react";

import { useTrades } from "./useTrades";
import { getTrades } from "../api/trades.api";
import type { Trade } from "../types/trade.types";

vi.mock("../api/trades.api", () => ({
  getTrades: vi.fn(),
}));

const mockedGetTrades = vi.mocked(getTrades);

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
];

beforeEach(() => {
  vi.resetAllMocks();
});

afterEach(cleanup);

describe("useTrades", () => {
  it("should initially be loading", () => {
    mockedGetTrades.mockResolvedValue(trades);

    const { result } = renderHook(() => useTrades());

    expect(result.current.loading).toBe(true);
  });

  it("should fetch trades successfully", async () => {
    mockedGetTrades.mockResolvedValue(trades);

    const { result } = renderHook(() => useTrades());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.trades).toEqual(trades);
    expect(result.current.error).toBeNull();
  });

  it("should handle API errors", async () => {
    mockedGetTrades.mockRejectedValue(new Error("Failed to fetch"));

    const { result } = renderHook(() => useTrades());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("Failed to fetch");
    expect(result.current.trades).toEqual([]);
  });

  it("should refresh trades manually", async () => {
    mockedGetTrades.mockResolvedValue(trades);

    const { result } = renderHook(() => useTrades());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const updatedTrades: Trade[] = [{ ...trades[0], quantity: 200 }];

    mockedGetTrades.mockResolvedValue(updatedTrades);

    await act(async () => {
      await result.current.refreshTrades();
    });

    expect(result.current.trades).toEqual(updatedTrades);
    expect(mockedGetTrades).toHaveBeenCalledTimes(2);
  });

  it("should retain existing trades when refresh fails", async () => {
    mockedGetTrades.mockResolvedValue(trades);

    const { result } = renderHook(() => useTrades());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    mockedGetTrades.mockRejectedValue(new Error("Network error"));

    await act(async () => {
      await result.current.refreshTrades();
    });

    expect(result.current.trades).toEqual(trades);
    expect(result.current.error).toBe("Network error");
  });

  it("should abort the previous request when refreshing", async () => {
    mockedGetTrades.mockImplementationOnce(
      () => new Promise<Trade[]>(() => {}),
    );

    mockedGetTrades.mockResolvedValueOnce(trades);

    const { result } = renderHook(() => useTrades());

    const previousSignal = mockedGetTrades.mock.calls[0][0];

    await act(async () => {
      await result.current.refreshTrades();
    });

    expect(previousSignal?.aborted).toBe(true);
    expect(result.current.trades).toEqual(trades);
    expect(result.current.loading).toBe(false);
  });

  it("should abort pending requests on unmount", () => {
    mockedGetTrades.mockImplementation(() => new Promise<Trade[]>(() => {}));

    const { unmount } = renderHook(() => useTrades());

    const signal = mockedGetTrades.mock.calls[0][0];

    unmount();

    expect(signal?.aborted).toBe(true);
  });
});
