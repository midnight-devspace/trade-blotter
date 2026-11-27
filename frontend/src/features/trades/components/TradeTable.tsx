import type { SortConfig, SortField, Trade } from "../types/trade.types";
import "./TradeTable.css";

interface TradeTableProps {
  trades: Trade[];
  sortConfig: SortConfig;
  onSort: (field: SortField) => void;
  onAmend: (trade: Trade) => void;
  onCancel: (trade: Trade) => void;
}

const columns: { field: SortField; label: string }[] = [
  { field: "id", label: "ID" },
  { field: "symbol", label: "Symbol" },
  { field: "quantity", label: "Quantity" },
  { field: "price", label: "Price" },
  { field: "side", label: "Side" },
  { field: "trader", label: "Trader" },
  { field: "book", label: "Book" },
  { field: "counterparty", label: "Counterparty" },
  { field: "tradeDate", label: "Trade Date" },
  { field: "status", label: "Status" },
];

export default function TradeTable({
  trades,
  sortConfig,
  onSort,
  onAmend,
  onCancel,
}: TradeTableProps) {
  return (
    <div className="trade-table-container">
      <table className="trade-table">
        <thead>
          <tr>
            {columns.map(({ field, label }) => (
              <th
                key={field}
                aria-sort={
                  sortConfig.field === field
                    ? sortConfig.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : undefined
                }
                className={
                  field === "quantity" || field === "price"
                    ? "trade-number"
                    : undefined
                }
              >
                <button
                  type="button"
                  className="trade-sort-button"
                  onClick={() => onSort(field)}
                >
                  {label}

                  <span aria-hidden="true">
                    {sortConfig.field === field
                      ? sortConfig.direction === "asc"
                        ? " ↑"
                        : " ↓"
                      : " ↕"}
                  </span>
                </button>
              </th>
            ))}
            <th scope="col">Actions</th>
          </tr>
        </thead>

        <tbody>
          {trades.map((trade) => (
            <tr key={trade.id}>
              <td>{trade.id}</td>
              <td>{trade.symbol}</td>
              <td className="trade-number">
                {trade.quantity.toLocaleString("en-US")}
              </td>
              <td className="trade-number">
                {trade.price.toLocaleString("en-US", {
                  minimumFractionDigits: 4,
                  maximumFractionDigits: 4,
                })}
              </td>
              <td className={`trade-side--${trade.side.toLowerCase()}`}>
                {trade.side}
              </td>
              <td>{trade.trader}</td>
              <td>{trade.book}</td>
              <td>{trade.counterparty}</td>
              <td>{new Date(trade.tradeDate).toLocaleString()}</td>
              <td>
                <span
                  className={`trade-status trade-status--${trade.status.toLowerCase()}`}
                >
                  {trade.status}
                </span>
              </td>
              <td>
                <div className="trade-actions">
                  <button
                    type="button"
                    className="trade-action-button"
                    disabled={trade.status === "CANCELLED"}
                    onClick={() => onAmend(trade)}
                  >
                    Amend
                  </button>
                  <button
                    type="button"
                    className="trade-action-button trade-action-button--cancel"
                    disabled={trade.status === "CANCELLED"}
                    onClick={() => onCancel(trade)}
                  >
                    Cancel
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
