export type TradeEventType =
  | "TRADE_CREATED"
  | "TRADE_AMENDED"
  | "TRADE_CANCELLED";

export interface TradeEvent {
  type: TradeEventType;
  tradeId: string;
}

export type ConnectionStatus = "CONNECTING" | "CONNECTED" | "DISCONNECTED";
