import { useState, useMemo } from "react";
import type { Trade, TradeFilters } from "../types/trade.types";

const DEFAULT_FILTERS: TradeFilters = {
  search: "",
  side: "ALL",
  status: "ALL",
};

export function useTradeFilter(trades: Trade[]) {
  const [filters, setFilters] = useState<TradeFilters>(DEFAULT_FILTERS);

  const filteredTrades = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return trades.filter((trade) => {
      const matchesSearch = [
        trade.id,
        trade.symbol,
        trade.trader,
        trade.book,
        trade.counterparty,
      ].some((value) => value.toLowerCase().includes(search));

      const matchesSide = filters.side === "ALL" || trade.side === filters.side;

      const matchesStatus =
        filters.status === "ALL" || trade.status === filters.status;

      return matchesSearch && matchesSide && matchesStatus;
    });
  }, [trades, filters]);

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  return {
    filters,
    setFilters,
    filteredTrades,
    clearFilters,
  };
}
