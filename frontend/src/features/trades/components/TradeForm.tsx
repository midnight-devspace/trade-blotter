import { useState } from "react";
import type { FormEvent } from "react";
import type { TradeFormValues, CreateTradeRequest } from "../types/trade.types";
import "./TradeForm.css";

const INITIAL_FORM_VALUES: TradeFormValues = {
  symbol: "",
  quantity: "",
  price: "",
  side: "BUY",
  trader: "",
  book: "",
  counterparty: "",
  tradeDate: "",
};

function toTradeRequest(values: TradeFormValues): CreateTradeRequest {
  return {
    symbol: values.symbol.trim(),
    quantity: Number(values.quantity),
    price: Number(values.price),
    side: values.side,
    trader: values.trader.trim(),
    book: values.book.trim(),
    counterparty: values.counterparty.trim(),
    tradeDate: values.tradeDate
      ? new Date(values.tradeDate).toISOString()
      : undefined,
  };
}

function validateTradeForm(values: TradeFormValues): string | null {
  if (!values.symbol.trim()) {
    return "Symbol is required";
  }

  if (!values.trader.trim()) {
    return "Trader is required";
  }

  if (!values.book.trim()) {
    return "Book is required";
  }

  if (!values.counterparty.trim()) {
    return "Counterparty is required";
  }

  return null;
}

interface TradeFormProps {
  initialValues?: TradeFormValues;
  onSubmit: (request: CreateTradeRequest) => Promise<void>;
  onCancel: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
}
export default function TradeForm({
  initialValues = INITIAL_FORM_VALUES,
  onSubmit,
  onCancel,
  onSubmittingChange,
}: TradeFormProps) {
  const [values, setValues] = useState<TradeFormValues>(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submitting) return;

    setError(null);

    const validationError = validateTradeForm(values);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    onSubmittingChange?.(true);
    try {
      const request = toTradeRequest(values);

      await onSubmit(request);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit trade");
    } finally {
      setSubmitting(false);
      onSubmittingChange?.(false);
    }
  };

  const handleChange = <K extends keyof TradeFormValues>(
    field: K,
    value: TradeFormValues[K],
  ) => {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <form className="trade-form" onSubmit={handleSubmit}>
      <div className="trade-form-field trade-form-field--full">
        <label htmlFor="symbol">Symbol *</label>
        <input
          id="symbol"
          value={values.symbol}
          onChange={(e) => handleChange("symbol", e.target.value)}
          placeholder="e.g. AAPL"
          required
          maxLength={20}
        />
      </div>

      <div className="trade-form-field">
        <label htmlFor="side">Side *</label>
        <select
          id="side"
          value={values.side}
          onChange={(e) =>
            handleChange("side", e.target.value as TradeFormValues["side"])
          }
          required
        >
          <option value="BUY">BUY</option>
          <option value="SELL">SELL</option>
        </select>
      </div>

      <div className="trade-form-field">
        <label htmlFor="quantity">Quantity *</label>
        <input
          id="quantity"
          type="number"
          value={values.quantity}
          onChange={(e) => handleChange("quantity", e.target.value)}
          min={1}
          max={2147483647}
          step={1}
          required
        />
      </div>

      <div className="trade-form-field">
        <label htmlFor="price">Price *</label>
        <input
          id="price"
          type="number"
          value={values.price}
          onChange={(e) => handleChange("price", e.target.value)}
          min={0.0001}
          max={999999999999.9999}
          step={0.0001}
          required
        />
      </div>

      <div className="trade-form-field">
        <label htmlFor="trader">Trader *</label>
        <input
          id="trader"
          value={values.trader}
          onChange={(e) => handleChange("trader", e.target.value)}
          placeholder="e.g. JSMITH"
          maxLength={100}
          required
        />
      </div>

      <div className="trade-form-field">
        <label htmlFor="book">Book *</label>
        <input
          id="book"
          value={values.book}
          onChange={(e) => handleChange("book", e.target.value)}
          placeholder="e.g. EQUITIES_US"
          maxLength={100}
          required
        />
      </div>

      <div className="trade-form-field">
        <label htmlFor="counterparty">Counterparty *</label>
        <input
          id="counterparty"
          value={values.counterparty}
          onChange={(e) => handleChange("counterparty", e.target.value)}
          placeholder="e.g. Goldman Sachs"
          maxLength={100}
          required
        />
      </div>

      <div className="trade-form-field">
        <label htmlFor="tradeDate">Trade Date (optional)</label>
        <input
          id="tradeDate"
          type="datetime-local"
          value={values.tradeDate}
          onChange={(e) => handleChange("tradeDate", e.target.value)}
        />
      </div>

      {error && (
        <p className="trade-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="trade-form-actions">
        <button type="button" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save Trade"}
        </button>
      </div>
    </form>
  );
}
