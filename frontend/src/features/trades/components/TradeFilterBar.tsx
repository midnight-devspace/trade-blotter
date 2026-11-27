import type { TradeFilters } from "../types/trade.types";
import "./TradeFilterBar.css";

interface TradeFilterBarProps {
  filters: TradeFilters;
  onChange: (filters: TradeFilters) => void;
  onClear: () => void;
}

export default function TradeFilterBar({
  filters,
  onChange,
  onClear,
}: TradeFilterBarProps) {
  return (
    <div className="trade-filter-bar">
      <input
        type="search"
        aria-label="Search trades"
        placeholder="Search trades..."
        value={filters.search}
        onChange={(e) =>
          onChange({
            ...filters,
            search: e.target.value,
          })
        }
      />

      <select
        aria-label="Filter by side"
        value={filters.side}
        onChange={(e) =>
          onChange({
            ...filters,
            side: e.target.value as TradeFilters["side"],
          })
        }
      >
        <option value="ALL">All Sides</option>
        <option value="BUY">BUY</option>
        <option value="SELL">SELL</option>
      </select>

      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) =>
          onChange({
            ...filters,
            status: e.target.value as TradeFilters["status"],
          })
        }
      >
        <option value="ALL">All Statuses</option>
        <option value="ACTIVE">ACTIVE</option>
        <option value="CANCELLED">CANCELLED</option>
      </select>

      <button type="button" onClick={onClear}>
        Clear Filters
      </button>
    </div>
  );
}
