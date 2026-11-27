import type { Trade } from '../entities/trade.entity.js';
import { TradeSide } from '../enums/trade-side.enum.js';
import { TradeStatus } from '../enums/trade-status.enum.js';

const STOCKS = [
  { symbol: 'AAPL', basePrice: 227.45 },
  { symbol: 'MSFT', basePrice: 534.22 },
  { symbol: 'TSLA', basePrice: 341.75 },
  { symbol: 'NVDA', basePrice: 180 },
  { symbol: 'AMZN', basePrice: 210 },
  { symbol: 'GOOGL', basePrice: 190 },
  { symbol: 'META', basePrice: 650 },
];

const TRADERS = ['JSMITH', 'ABROWN', 'MJONES', 'RWILSON', 'KLEE'];

const BOOKS = ['EQUITIES_UK', 'EQUITIES_US', 'TECH_GROWTH'];

const COUNTERPARTIES = [
  'Goldman Sachs',
  'JP Morgan',
  'Morgan Stanley',
  'Citigroup',
  'Barclays',
];

function randomItem<T>(items: readonly T[]): T {
  const index = Math.floor(Math.random() * items.length);
  return items[index]!;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomPrice(basePrice: number): number {
  const variation = Math.random() * 0.1 - 0.05;

  return Number((basePrice * (1 + variation)).toFixed(4));
}

function randomTradeDate(): Date {
  const now = Date.now();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;

  return new Date(now - Math.random() * sevenDays);
}

function generateTrade(): Omit<Trade, 'id'> {
  const stock = randomItem(STOCKS);

  return {
    symbol: stock.symbol,
    quantity: randomInt(100, 5000),
    price: randomPrice(stock.basePrice),
    side: randomItem(Object.values(TradeSide)),
    trader: randomItem(TRADERS),
    book: randomItem(BOOKS),
    counterparty: randomItem(COUNTERPARTIES),
    tradeDate: randomTradeDate(),
    status: Math.random() < 0.9 ? TradeStatus.ACTIVE : TradeStatus.CANCELLED,
  };
}

export function generateTrades(count: number = 500): Omit<Trade, 'id'>[] {
  return Array.from({ length: count }, () => generateTrade());
}
