import type { Trade } from "../types/trade.types";

interface TradeCancelConfirmationProps {
  trade: Trade;
  onConfirm: () => void;
  onCancel: () => void;
  submitting: boolean;
  error: string | null;
}
export default function TradeCancelConfirmation({
  trade,
  onConfirm,
  onCancel,
  submitting,
  error,
}: TradeCancelConfirmationProps) {
  return (
    <div className="trade-cancel-confirmation">
      <p>Are you sure you want to cancel this trade?</p>

      <div className="trade-cancel-details">
        <p>Symbol: {trade.symbol}</p>
        <p>Quantity: {trade.quantity}</p>
        <p>Price: {trade.price.toFixed(4)}</p>
        <p>Side: {trade.side}</p>
        <p>Trader: {trade.trader}</p>
      </div>

      <p className="trade-cancel-warning">This action cannot be undone.</p>

      {error && (
        <p className="trade-form-error" role="alert">
          {error}
        </p>
      )}
      <div className="trade-form-actions">
        <button type="button" onClick={onCancel} disabled={submitting}>
          Keep Trade
        </button>

        <button
          type="button"
          className="trade-cancel-confirm-button"
          onClick={onConfirm}
          disabled={submitting}
        >
          {submitting ? "Cancelling..." : "Confirm Cancellation"}
        </button>
      </div>
    </div>
  );
}
