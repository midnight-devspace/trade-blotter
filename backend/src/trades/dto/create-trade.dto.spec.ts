import { describe, it, expect } from 'vitest';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateTradeDto } from './create-trade.dto.js';
import { TradeSide } from '../enums/trade-side.enum.js';
import { AmendTradeDto } from './amend-trade.dto.js';

describe('CreateTradeDto', () => {
  const validTrade = {
    symbol: 'AAPL',
    quantity: 100,
    price: 227.45,
    side: TradeSide.BUY,
    trader: 'JSMITH',
    book: 'EQUITIES_US',
    counterparty: 'Goldman Sachs',
    tradeDate: '2026-11-26T09:15:23Z',
  };

  it('should accept a valid trade', async () => {
    const dto = plainToInstance(CreateTradeDto, validTrade);

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it.each([
    ['symbol', ''],
    ['symbol', '   '],
    ['quantity', -1],
    ['quantity', 0],
    ['quantity', 10.5],
    ['quantity', '100'],
    ['quantity', 2147483648],
    ['price', -1],
    ['price', 0],
    ['price', 10.12345],
    ['side', 'HOLD'],
    ['trader', ''],
    ['book', ''],
    ['counterparty', ''],
    ['tradeDate', 'invalid-date'],
    ['tradeDate', null],
  ])('should reject invalid %s: %s', async (field, value) => {
    const dto = plainToInstance(CreateTradeDto, {
      ...validTrade,
      [field]: value,
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === field)).toBe(true);
  });

  it.each([
    ['symbol', 20],
    ['trader', 100],
    ['book', 100],
    ['counterparty', 100],
  ])('should reject %s exceeding maximum length', async (field, max) => {
    const dto = plainToInstance(CreateTradeDto, {
      ...validTrade,
      [field]: 'A'.repeat(max + 1),
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === field)).toBe(true);
  });

  it('should accept valid boundary values', async () => {
    const dto = plainToInstance(CreateTradeDto, {
      ...validTrade,
      symbol: 'A'.repeat(20),
      quantity: 2147483647,
      price: 0.0001,
      trader: 'A'.repeat(100),
      book: 'A'.repeat(100),
      counterparty: 'A'.repeat(100),
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('should accept a trade without tradeDate', async () => {
    const dto = plainToInstance(CreateTradeDto, {
      ...validTrade,
      tradeDate: undefined,
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it.each([
    'symbol',
    'quantity',
    'price',
    'side',
    'trader',
    'book',
    'counterparty',
  ])('should reject missing %s', async (field) => {
    const dto = plainToInstance(CreateTradeDto, {
      ...validTrade,
      [field]: undefined,
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === field)).toBe(true);
  });

  it.each([
    ['id', 'custom-id'],
    ['status', 'CANCELLED'],
  ])('should reject unauthorized property %s', async (field, value) => {
    const dto = plainToInstance(CreateTradeDto, {
      ...validTrade,
      [field]: value,
    });

    const errors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    expect(errors.some((error) => error.property === field)).toBe(true);
  });

  it.each([
    ['id', 'custom-id'],
    ['status', 'CANCELLED'],
  ])('should reject unauthorized property %s', async (field, value) => {
    const dto = plainToInstance(AmendTradeDto, {
      [field]: value,
    });

    const errors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    expect(errors.some((error) => error.property === field)).toBe(true);
  });

  it('should accept an empty object at DTO level', async () => {
    const dto = plainToInstance(AmendTradeDto, {});

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });
});
