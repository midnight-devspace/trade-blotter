import { describe, it, expect } from "vitest";

import { toTradeFormValues, toAmendTradeRequest } from "./trade-form.utils";

import type { Trade, CreateTradeRequest } from "../types/trade.types";

const trade: Trade = {
  id: "1",
  symbol: "AAPL",
  quantity: 100,
  price: 150.25,
  side: "BUY",
  trader: "Trader A",
  book: "Book A",
  counterparty: "Bank A",
  tradeDate: "2026-11-27T10:00:00Z",
  status: "ACTIVE",
};

const request: CreateTradeRequest = {
  symbol: "AAPL",
  quantity: 100,
  price: 150.25,
  side: "BUY",
  trader: "Trader A",
  book: "Book A",
  counterparty: "Bank A",
  tradeDate: "2026-11-27T10:00:00.000Z",
};

describe("toTradeFormValues", () => {
  it("should convert numeric values to strings", () => {
    const result = toTradeFormValues(trade);

    expect(result.quantity).toBe("100");
    expect(result.price).toBe("150.25");
  });

  it("should preserve editable trade fields", () => {
    const result = toTradeFormValues(trade);

    expect(result).toMatchObject({
      symbol: trade.symbol,
      side: trade.side,
      trader: trade.trader,
      book: trade.book,
      counterparty: trade.counterparty,
    });
  });

  it("should convert trade date to local datetime format", () => {
    const result = toTradeFormValues(trade);

    expect(result.tradeDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);

    expect(new Date(result.tradeDate).toISOString()).toBe(
      new Date(trade.tradeDate).toISOString(),
    );
  });
});

describe("toAmendTradeRequest", () => {
  it("should return an empty object when nothing changed", () => {
    expect(toAmendTradeRequest(trade, request)).toEqual({});
  });

  it("should return only the changed quantity", () => {
    const result = toAmendTradeRequest(trade, {
      ...request,
      quantity: 200,
    });

    expect(result).toEqual({
      quantity: 200,
    });
  });

  it("should return multiple changed fields", () => {
    const result = toAmendTradeRequest(trade, {
      ...request,
      quantity: 200,
      price: 175,
      side: "SELL",
    });

    expect(result).toEqual({
      quantity: 200,
      price: 175,
      side: "SELL",
    });
  });

  it("should detect a changed trade date", () => {
    const result = toAmendTradeRequest(trade, {
      ...request,
      tradeDate: "2026-11-28T10:00:00.000Z",
    });

    expect(result).toEqual({
      tradeDate: "2026-11-28T10:00:00.000Z",
    });
  });

  it("should not include an omitted trade date", () => {
    const requestWithoutDate = { ...request };

    delete requestWithoutDate.tradeDate;

    expect(toAmendTradeRequest(trade, requestWithoutDate)).toEqual({});
  });
});
