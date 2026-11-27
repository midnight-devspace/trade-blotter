import { useState, useMemo } from "react";
import type { Trade, SortConfig, SortField } from "../types/trade.types";

export function useTradeSort(trades: Trade[]) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: "tradeDate",
    direction: "desc",
  });

  const sortBy = (field: SortField) => {
    setSortConfig((previous) => ({
      field,
      direction:
        previous.field === field && previous.direction === "asc"
          ? "desc"
          : "asc",
    }));
  };

  const sortedTrades = useMemo(() => {
    return [...trades].sort((a, b) => {
      const aValue = a[sortConfig.field];
      const bValue = b[sortConfig.field];

      let comparison: number;

      if (sortConfig.field === "tradeDate") {
        comparison =
          new Date(a.tradeDate).getTime() - new Date(b.tradeDate).getTime();
      } else if (typeof aValue === "number" && typeof bValue === "number") {
        comparison = aValue - bValue;
      } else {
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return sortConfig.direction === "asc" ? comparison : -comparison;
    });
  }, [trades, sortConfig]);

  return {
    sortedTrades,
    sortConfig,
    sortBy,
  };
}
