export type TradeSide = "BUY" | "SELL";

export type TradeStatus = "ACTIVE" | "CANCELLED";

export type SortField = keyof Trade;

export type SortDirection = "asc" | "desc";

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export interface TradeFilters {
  search: string;
  side: TradeSide | "ALL";
  status: TradeStatus | "ALL";
}

export interface Trade {
  id: string;
  symbol: string;
  quantity: number;
  price: number;
  side: TradeSide;
  trader: string;
  book: string;
  counterparty: string;
  tradeDate: string;
  status: TradeStatus;
}

export interface TradeFormValues {
  symbol: string;
  quantity: string;
  price: string;
  side: TradeSide;
  trader: string;
  book: string;
  counterparty: string;
  tradeDate: string;
}

export type CreateTradeRequest = Omit<Trade, "id" | "status" | "tradeDate"> & {
  tradeDate?: string;
};

export type AmendTradeRequest = Partial<CreateTradeRequest>;
