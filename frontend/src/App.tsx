import "./App.css";
import TradeTable from "./features/trades/components/TradeTable";
import { useTrades } from "./features/trades/hooks/useTrades";
import { useTradeSort } from "./features/trades/hooks/useTradeSort";
import TradeFilterBar from "./features/trades/components/TradeFilterBar";
import { useTradeFilter } from "./features/trades/hooks/useTradeFilter";
import TradePagination from "./features/trades/components/TradePagination";
import { useTradePagination } from "./features/trades/hooks/useTradePagination";
import { useEffect, useState } from "react";
import TradeDialog from "./features/trades/components/TradeDialog";
import TradeForm from "./features/trades/components/TradeForm";
import {
  createTrade,
  amendTrade,
  cancelTrade,
} from "./features/trades/api/trades.api";
import type { CreateTradeRequest } from "./features/trades/types/trade.types";
import type { Trade } from "./features/trades/types/trade.types";
import {
  toTradeFormValues,
  toAmendTradeRequest,
} from "./features/trades/utils/trade-form.utils";
import TradeCancelConfirmation from "./features/trades/components/TradeCancelConfirmation";
import { useTradeEvents } from "./features/trades/hooks/useTradeEvents";

function App() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);

  const [tradeToCancel, setTradeToCancel] = useState<Trade | null>(null);

  const [isCancelling, setIsCancelling] = useState(false);

  const [cancelError, setCancelError] = useState<string | null>(null);

  const [notification, setNotification] = useState<string | null>(null);

  const { trades, loading, error, refreshTrades } = useTrades();

  const { connectionStatus } = useTradeEvents(refreshTrades);

  const { filters, setFilters, filteredTrades, clearFilters } =
    useTradeFilter(trades);

  const { sortedTrades, sortConfig, sortBy } = useTradeSort(filteredTrades);

  const {
    paginatedTrades,
    currentPage,
    totalPages,
    totalRecords,
    pageSize,
    goToPage,
    resetPage,
  } = useTradePagination(sortedTrades);

  const handleCreateTrade = async (request: CreateTradeRequest) => {
    await createTrade(request);

    setNotification("Trade successfully created.");

    setIsCreateOpen(false);

    await refreshTrades();
  };

  const handleAmendTrade = async (request: CreateTradeRequest) => {
    if (!selectedTrade) return;

    const changes = toAmendTradeRequest(selectedTrade, request);

    if (Object.keys(changes).length === 0) {
      throw new Error("No changes detected.");
    }

    await amendTrade(selectedTrade.id, changes);

    setNotification("Trade successfully amended.");

    setSelectedTrade(null);

    await refreshTrades();
  };

  const handleCancelTrade = async () => {
    if (!tradeToCancel || isCancelling) return;

    setIsCancelling(true);
    setCancelError(null);

    try {
      await cancelTrade(tradeToCancel.id);

      setNotification("Trade successfully cancelled.");
      setTradeToCancel(null);

      await refreshTrades();
    } catch (err) {
      setCancelError(
        err instanceof Error ? err.message : "Failed to cancel trade",
      );
    } finally {
      setIsCancelling(false);
    }
  };

  useEffect(() => {
    if (!notification) return;

    const timeout = setTimeout(() => {
      setNotification(null);
    }, 5000);

    return () => clearTimeout(timeout);
  }, [notification]);

  return (
    <main className="app">
      <header className="app-header">
        <div className="app-header__title">
          <h1>Trade Blotter</h1>
          <p>Equity Trade Management</p>
        </div>

        <div
          className={`connection-status connection-status--${connectionStatus.toLowerCase()}`}
          role="status"
        >
          <span className="connection-status-dot" />

          {connectionStatus === "CONNECTED"
            ? "Live"
            : connectionStatus === "CONNECTING"
              ? "Connecting..."
              : "Disconnected"}
        </div>
      </header>

      <div className="app-toolbar">
        <button
          className="button-secondary"
          onClick={refreshTrades}
          disabled={loading}
        >
          Refresh
        </button>

        <button
          className="button-primary"
          onClick={() => setIsCreateOpen(true)}
        >
          + Create Trade
        </button>
      </div>
      <TradeFilterBar
        filters={filters}
        onChange={(newFilters) => {
          setFilters(newFilters);
          resetPage();
        }}
        onClear={() => {
          clearFilters();
          resetPage();
        }}
      />

      {loading && trades.length === 0 && (
        <div className="trade-state" role="status">
          Loading trades...
        </div>
      )}

      {loading && trades.length > 0 && (
        <div className="trade-refreshing" role="status">
          Updating trades...
        </div>
      )}

      {error && (
        <div className="trade-state trade-state--error" role="alert">
          <strong>Unable to load trades.</strong>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && filteredTrades.length === 0 && (
        <div className="trade-state">
          <strong>
            {trades.length === 0 ? "No trades available" : "No matching trades"}
          </strong>

          <p>
            {trades.length === 0
              ? "Create a trade to get started."
              : "Try adjusting your search or filters."}
          </p>
        </div>
      )}

      {sortedTrades.length > 0 && (
        <>
          <TradeTable
            trades={paginatedTrades}
            sortConfig={sortConfig}
            onSort={(field) => {
              sortBy(field);
              resetPage();
            }}
            onAmend={setSelectedTrade}
            onCancel={setTradeToCancel}
          />

          <TradePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalRecords={totalRecords}
            pageSize={pageSize}
            onPageChange={goToPage}
          />
        </>
      )}

      {isCreateOpen && (
        <TradeDialog
          title="Create Trade"
          onClose={() => setIsCreateOpen(false)}
          preventClose={isSubmitting}
        >
          <TradeForm
            onSubmit={handleCreateTrade}
            onCancel={() => setIsCreateOpen(false)}
            onSubmittingChange={setIsSubmitting}
          />
        </TradeDialog>
      )}

      {selectedTrade && (
        <TradeDialog
          title="Amend Trade"
          onClose={() => setSelectedTrade(null)}
          preventClose={isSubmitting}
        >
          <TradeForm
            key={selectedTrade.id}
            initialValues={toTradeFormValues(selectedTrade)}
            onSubmit={handleAmendTrade}
            onCancel={() => setSelectedTrade(null)}
            onSubmittingChange={setIsSubmitting}
          />
        </TradeDialog>
      )}

      {tradeToCancel && (
        <TradeDialog
          title="Cancel Trade"
          onClose={() => setTradeToCancel(null)}
          preventClose={isCancelling}
        >
          <TradeCancelConfirmation
            trade={tradeToCancel}
            onConfirm={handleCancelTrade}
            onCancel={() => setTradeToCancel(null)}
            submitting={isCancelling}
            error={cancelError}
          />
        </TradeDialog>
      )}

      {notification && (
        <div className="toast-notification" role="status">
          <span>✓ {notification}</span>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotification(null)}
          >
            ×
          </button>
        </div>
      )}
    </main>
  );
}

export default App;
