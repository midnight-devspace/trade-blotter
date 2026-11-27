import { describe, it, expect } from 'vitest';
import { generateTrades } from './trade.generator.js';
import { TradeSide } from '../enums/trade-side.enum.js';
import { TradeStatus } from '../enums/trade-status.enum.js';

describe('Trade Generator', () => {
  it('should generate 500 trades by default', () => {
    const trades = generateTrades();

    expect(trades).toHaveLength(500);
  });

  it('should generate the requested number of trades', () => {
    const trades = generateTrades(10);

    expect(trades).toHaveLength(10);
  });

  it('should generate valid quantities', () => {
    const trades = generateTrades();

    for (const trade of trades) {
      expect(Number.isInteger(trade.quantity)).toBe(true);
      expect(trade.quantity).toBeGreaterThanOrEqual(100);
      expect(trade.quantity).toBeLessThanOrEqual(5000);
    }
  });

  it('should generate valid prices', () => {
    const trades = generateTrades();

    for (const trade of trades) {
      expect(Number.isFinite(trade.price)).toBe(true);
      expect(trade.price).toBeGreaterThan(0);
    }
  });

  it('should generate valid side and status values', () => {
    const trades = generateTrades();

    for (const trade of trades) {
      expect(Object.values(TradeSide)).toContain(trade.side);
      expect(Object.values(TradeStatus)).toContain(trade.status);
    }
  });

  it('should generate non-empty required text fields', () => {
    const trades = generateTrades();

    for (const trade of trades) {
      expect(trade.symbol.trim()).not.toBe('');
      expect(trade.trader.trim()).not.toBe('');
      expect(trade.book.trim()).not.toBe('');
      expect(trade.counterparty.trim()).not.toBe('');
    }
  });

  it('should generate dates within the last seven days', () => {
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    const earliest = Date.now() - sevenDays;

    const trades = generateTrades();
    const latest = Date.now();

    for (const trade of trades) {
      const timestamp = trade.tradeDate.getTime();

      expect(timestamp).toBeGreaterThanOrEqual(earliest);
      expect(timestamp).toBeLessThanOrEqual(latest);
    }
  });

  it('should not generate trade IDs', () => {
    const trades = generateTrades();

    for (const trade of trades) {
      expect(trade).not.toHaveProperty('id');
    }
  });
});
