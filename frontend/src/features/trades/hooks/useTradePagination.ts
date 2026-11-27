import { useState } from "react";
import type { Trade } from "../types/trade.types";

const PAGE_SIZE = 50;

export function useTradePagination(trades: Trade[]) {
  const [page, setPage] = useState(1);

  const totalRecords = trades.length;

  const totalPages = Math.max(1, Math.ceil(totalRecords / PAGE_SIZE));

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;

  const paginatedTrades = trades.slice(startIndex, endIndex);

  const goToPage = (targetPage: number) => {
    setPage(Math.max(1, Math.min(targetPage, totalPages)));
  };

  const resetPage = () => {
    setPage(1);
  };

  return {
    paginatedTrades,
    currentPage,
    totalPages,
    totalRecords,
    pageSize: PAGE_SIZE,
    goToPage,
    resetPage,
  };
}
