import { useState, useEffect, useCallback, useRef } from "react";

import { getTrades } from "../api/trades.api";
import type { Trade } from "../types/trade.types";

export function useTrades() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);

  const fetchTrades = useCallback(async () => {
    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    await getTrades(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setTrades(data);
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : "Failed to fetch trades",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
  }, []);

  const refreshTrades = useCallback(async () => {
    setLoading(true);
    setError(null);

    await fetchTrades();
  }, [fetchTrades]);

  useEffect(() => {
    void fetchTrades();

    return () => {
      controllerRef.current?.abort();
    };
  }, [fetchTrades]);

  return {
    trades,
    loading,
    error,
    refreshTrades,
  };
}
