import type {
  Trade,
  TradeFormValues,
  CreateTradeRequest,
  AmendTradeRequest,
} from "../types/trade.types";

export function toTradeFormValues(trade: Trade): TradeFormValues {
  const date = new Date(trade.tradeDate);

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return {
    symbol: trade.symbol,
    quantity: String(trade.quantity),
    price: String(trade.price),
    side: trade.side,
    trader: trade.trader,
    book: trade.book,
    counterparty: trade.counterparty,
    tradeDate: localDate.toISOString().slice(0, 16),
  };
}

export function toAmendTradeRequest(
  original: Trade,
  updated: CreateTradeRequest,
): AmendTradeRequest {
  const changes: AmendTradeRequest = {};

  if (original.symbol !== updated.symbol) {
    changes.symbol = updated.symbol;
  }

  if (original.quantity !== updated.quantity) {
    changes.quantity = updated.quantity;
  }

  if (original.price !== updated.price) {
    changes.price = updated.price;
  }

  if (original.side !== updated.side) {
    changes.side = updated.side;
  }

  if (original.trader !== updated.trader) {
    changes.trader = updated.trader;
  }

  if (original.book !== updated.book) {
    changes.book = updated.book;
  }

  if (original.counterparty !== updated.counterparty) {
    changes.counterparty = updated.counterparty;
  }

  const originalDate = new Date(original.tradeDate);
  originalDate.setSeconds(0, 0);

  if (updated.tradeDate && originalDate.toISOString() !== updated.tradeDate) {
    changes.tradeDate = updated.tradeDate;
  }

  return changes;
}
