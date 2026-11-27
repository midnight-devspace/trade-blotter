import { describe, it, expect } from 'vitest';
import { EventSource } from 'eventsource';

const BASE_URL = process.env.TEST_API_URL ?? 'http://localhost:3000/api/v1';

const validTrade = {
  symbol: 'AAPL',
  quantity: 100,
  price: 150.25,
  side: 'BUY',
  trader: 'Integration Test Trader',
  book: 'Test Book',
  counterparty: 'Test Bank',
};

async function createTestTrade() {
  const response = await fetch(`${BASE_URL}/trades`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(validTrade),
  });

  expect(response.status).toBe(201);

  return response.json();
}

interface TradeEvent {
  type: string;
  tradeId: string;
}

function connectToTradeEvents() {
  const source = new EventSource(`${BASE_URL}/trades/events`);

  return source;
}

function waitForConnection(source: EventSource): Promise<void> {
  return new Promise((resolve, reject) => {
    source.onopen = () => resolve();
    source.onerror = () => reject(new Error('SSE connection failed'));
  });
}

function waitForTradeEvent(source: EventSource): Promise<TradeEvent> {
  return new Promise((resolve) => {
    source.addEventListener(
      'trades-changed',
      (event) => {
        resolve(JSON.parse(event.data));
      },
      { once: true },
    );
  });
}

describe('Trades API Integration', () => {
  it('should retrieve trades successfully', async () => {
    const response = await fetch(`${BASE_URL}/trades`);

    expect(response.status).toBe(200);

    const trades = await response.json();

    expect(Array.isArray(trades)).toBe(true);
    expect(trades.length).toBeGreaterThan(0);

    expect(trades[0]).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        symbol: expect.any(String),
        quantity: expect.any(Number),
        price: expect.any(Number),
        side: expect.any(String),
        trader: expect.any(String),
        book: expect.any(String),
        counterparty: expect.any(String),
        tradeDate: expect.any(String),
        status: expect.any(String),
      }),
    );
  });

  it('should create and persist a valid trade', async () => {
    const response = await fetch(`${BASE_URL}/trades`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(validTrade),
    });

    expect(response.status).toBe(201);

    const createdTrade = await response.json();

    expect(createdTrade).toMatchObject({
      ...validTrade,
      id: expect.any(String),
      status: 'ACTIVE',
      tradeDate: expect.any(String),
    });

    const getResponse = await fetch(`${BASE_URL}/trades/${createdTrade.id}`);

    expect(getResponse.status).toBe(200);

    const persistedTrade = await getResponse.json();

    expect(persistedTrade).toEqual(createdTrade);
  });

  it('should reject an invalid quantity', async () => {
    const response = await fetch(`${BASE_URL}/trades`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...validTrade,
        quantity: 0,
      }),
    });

    expect(response.status).toBe(400);
  });

  it('should reject an invalid price', async () => {
    const response = await fetch(`${BASE_URL}/trades`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...validTrade,
        price: -100,
      }),
    });

    expect(response.status).toBe(400);
  });

  it('should reject a missing required field', async () => {
    const response = await fetch(`${BASE_URL}/trades`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...validTrade,
        symbol: undefined,
      }),
    });

    expect(response.status).toBe(400);
  });

  it('should amend an active trade and persist changes', async () => {
    const trade = await createTestTrade();

    const response = await fetch(`${BASE_URL}/trades/${trade.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        quantity: 200,
        price: 175.5,
      }),
    });

    expect(response.status).toBe(200);

    const amendedTrade = await response.json();

    expect(amendedTrade).toEqual({
      ...trade,
      quantity: 200,
      price: 175.5,
    });

    const getResponse = await fetch(`${BASE_URL}/trades/${trade.id}`);

    expect(getResponse.status).toBe(200);

    const persistedTrade = await getResponse.json();

    expect(persistedTrade).toEqual(amendedTrade);
  });

  it('should reject an amendment with invalid quantity', async () => {
    const trade = await createTestTrade();

    const response = await fetch(`${BASE_URL}/trades/${trade.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        quantity: -1,
      }),
    });

    expect(response.status).toBe(400);

    const getResponse = await fetch(`${BASE_URL}/trades/${trade.id}`);

    expect(getResponse.status).toBe(200);
    expect(await getResponse.json()).toEqual(trade);
  });

  it('should return 404 when amending a nonexistent trade', async () => {
    const nonexistentId = crypto.randomUUID();

    const response = await fetch(`${BASE_URL}/trades/${nonexistentId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        quantity: 200,
      }),
    });

    expect(response.status).toBe(404);
  });

  it('should cancel an active trade and persist its status', async () => {
    const trade = await createTestTrade();

    const response = await fetch(`${BASE_URL}/trades/${trade.id}/cancel`, {
      method: 'PATCH',
    });

    expect(response.status).toBe(200);

    const cancelledTrade = await response.json();

    expect(cancelledTrade).toEqual({
      ...trade,
      status: 'CANCELLED',
    });

    const getResponse = await fetch(`${BASE_URL}/trades/${trade.id}`);

    expect(getResponse.status).toBe(200);
    expect(await getResponse.json()).toEqual(cancelledTrade);
  });

  it('should reject cancellation of an already cancelled trade', async () => {
    const trade = await createTestTrade();

    const firstResponse = await fetch(`${BASE_URL}/trades/${trade.id}/cancel`, {
      method: 'PATCH',
    });

    expect(firstResponse.status).toBe(200);

    const secondResponse = await fetch(
      `${BASE_URL}/trades/${trade.id}/cancel`,
      { method: 'PATCH' },
    );

    expect(secondResponse.status).toBe(409);
  });

  it('should reject amendment of a cancelled trade', async () => {
    const trade = await createTestTrade();

    const cancelResponse = await fetch(
      `${BASE_URL}/trades/${trade.id}/cancel`,
      { method: 'PATCH' },
    );

    expect(cancelResponse.status).toBe(200);

    const response = await fetch(`${BASE_URL}/trades/${trade.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        quantity: 999,
      }),
    });

    expect(response.status).toBe(409);

    const getResponse = await fetch(`${BASE_URL}/trades/${trade.id}`);

    expect(getResponse.status).toBe(200);

    expect(await getResponse.json()).toEqual({
      ...trade,
      status: 'CANCELLED',
    });
  });

  it('should return 404 when cancelling a nonexistent trade', async () => {
    const nonexistentId = crypto.randomUUID();

    const response = await fetch(`${BASE_URL}/trades/${nonexistentId}/cancel`, {
      method: 'PATCH',
    });

    expect(response.status).toBe(404);
  });

  it('should allow only one concurrent cancellation', async () => {
    const trade = await createTestTrade();

    const responses = await Promise.all([
      fetch(`${BASE_URL}/trades/${trade.id}/cancel`, {
        method: 'PATCH',
      }),
      fetch(`${BASE_URL}/trades/${trade.id}/cancel`, {
        method: 'PATCH',
      }),
    ]);

    const statuses = responses
      .map((response) => response.status)
      .sort((a, b) => a - b);

    expect(statuses).toEqual([200, 409]);

    const getResponse = await fetch(`${BASE_URL}/trades/${trade.id}`);

    expect(getResponse.status).toBe(200);

    expect(await getResponse.json()).toEqual({
      ...trade,
      status: 'CANCELLED',
    });
  });
  it('should publish an SSE event when a trade is created', async () => {
    const source = connectToTradeEvents();

    try {
      await waitForConnection(source);

      const eventPromise = waitForTradeEvent(source);

      const trade = await createTestTrade();

      const event = await eventPromise;

      expect(event).toEqual({
        type: 'TRADE_CREATED',
        tradeId: trade.id,
      });
    } finally {
      source.close();
    }
  });

  it('should publish an SSE event when a trade is amended', async () => {
    const trade = await createTestTrade();
    const source = connectToTradeEvents();

    try {
      await waitForConnection(source);

      const eventPromise = waitForTradeEvent(source);

      const response = await fetch(`${BASE_URL}/trades/${trade.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quantity: 250,
        }),
      });

      expect(response.status).toBe(200);

      const event = await eventPromise;

      expect(event).toEqual({
        type: 'TRADE_AMENDED',
        tradeId: trade.id,
      });
    } finally {
      source.close();
    }
  });

  it('should publish an SSE event when a trade is cancelled', async () => {
    const trade = await createTestTrade();
    const source = connectToTradeEvents();

    try {
      await waitForConnection(source);

      const eventPromise = waitForTradeEvent(source);

      const response = await fetch(`${BASE_URL}/trades/${trade.id}/cancel`, {
        method: 'PATCH',
      });

      expect(response.status).toBe(200);

      const event = await eventPromise;

      expect(event).toEqual({
        type: 'TRADE_CANCELLED',
        tradeId: trade.id,
      });
    } finally {
      source.close();
    }
  });
});
