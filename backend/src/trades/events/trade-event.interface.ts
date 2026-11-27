import { TradeEventType } from '../enums/trade-event-type.enum.js';

export interface TradeEvent {
  type: TradeEventType;
  tradeId: string;
}
