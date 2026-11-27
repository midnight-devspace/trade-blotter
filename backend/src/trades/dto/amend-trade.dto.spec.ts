import { describe, it, expect } from 'vitest';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { AmendTradeDto } from './amend-trade.dto.js';

describe('AmendTradeDto', () => {
  it('should accept a partial update', async () => {
    const dto = plainToInstance(AmendTradeDto, {
      quantity: 200,
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('should accept omitted properties', async () => {
    const dto = plainToInstance(AmendTradeDto, {
      price: 250.5,
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it.each([
    ['symbol', ''],
    ['quantity', -100],
    ['quantity', 10.5],
    ['price', 0],
    ['price', 10.12345],
    ['side', 'HOLD'],
    ['trader', ''],
    ['book', ''],
    ['counterparty', ''],
    ['tradeDate', 'invalid-date'],
  ])('should reject invalid %s: %s', async (field, value) => {
    const dto = plainToInstance(AmendTradeDto, {
      [field]: value,
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === field)).toBe(true);
  });

  it.each([
    'symbol',
    'quantity',
    'price',
    'side',
    'trader',
    'book',
    'counterparty',
    'tradeDate',
  ])('should reject null %s', async (field) => {
    const dto = plainToInstance(AmendTradeDto, {
      [field]: null,
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === field)).toBe(true);
  });
});
