import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { TradesController } from './trades.controller.js';
import { TradesService } from './trades.service.js';
import { generateTrades } from './seeds/trade.generator.js';
import { randomUUID } from 'crypto';
import { ConflictException, NotFoundException } from '@nestjs/common';
import type { CreateTradeDto } from './dto/create-trade.dto.js';
import { TradeSide } from './enums/trade-side.enum.js';
import { TradeStatus } from './enums/trade-status.enum.js';
import type { AmendTradeDto } from './dto/amend-trade.dto.js';
import { Subject } from 'rxjs';
import { TradeEventsService } from './events/trade-events.service.js';
import { TradeEventType } from './enums/trade-event-type.enum.js';
import type { TradeEvent } from './events/trade-event.interface.js';

describe('TradesController', () => {
  let controller: TradesController;

  const validDto: CreateTradeDto = {
    symbol: 'AAPL',
    quantity: 100,
    price: 227.45,
    side: TradeSide.BUY,
    trader: 'JSMITH',
    book: 'EQUITIES_US',
    counterparty: 'Goldman Sachs',
  };

  const mockTradesService = {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    amend: vi.fn(),
    cancel: vi.fn(),
  };

  const mockTradeEventsService = {
    subscribe: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module = await Test.createTestingModule({
      controllers: [TradesController],
      providers: [
        {
          provide: TradesService,
          useValue: mockTradesService,
        },
        {
          provide: TradeEventsService,
          useValue: mockTradeEventsService,
        },
      ],
    }).compile();

    controller = module.get(TradesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all trades from the service', async () => {
    const trades = generateTrades(3).map((trade, index) => ({
      ...trade,
      id: `trade-${index + 1}`,
    }));

    mockTradesService.findAll.mockResolvedValue(trades);

    const result = await controller.findAll();

    expect(result).toEqual(trades);
    expect(mockTradesService.findAll).toHaveBeenCalledTimes(1);
  });

  it('should return an empty array when no trades exist', async () => {
    mockTradesService.findAll.mockResolvedValue([]);

    const result = await controller.findAll();

    expect(result).toEqual([]);
  });

  it('should propagate service errors', async () => {
    mockTradesService.findAll.mockRejectedValue(
      new Error('Failed to retrieve trades'),
    );

    await expect(controller.findAll()).rejects.toThrow(
      'Failed to retrieve trades',
    );
  });

  it('should return a trade by ID', async () => {
    const trade = {
      ...generateTrades(1)[0]!,
      id: randomUUID(),
    };

    mockTradesService.findById.mockResolvedValue(trade);

    const result = await controller.findById(trade.id);

    expect(result).toEqual(trade);

    expect(mockTradesService.findById).toHaveBeenCalledWith(trade.id);
  });

  it('should propagate NotFoundException', async () => {
    const id = randomUUID();

    mockTradesService.findById.mockRejectedValue(
      new NotFoundException(`Trade ${id} not found`),
    );

    await expect(controller.findById(id)).rejects.toThrow(NotFoundException);
  });

  it('should create and return a new trade', async () => {
    const savedTrade = {
      ...validDto,
      id: randomUUID(),
      status: TradeStatus.ACTIVE,
      tradeDate: new Date(),
    };

    mockTradesService.create.mockResolvedValue(savedTrade);

    const result = await controller.create(validDto);

    expect(mockTradesService.create).toHaveBeenCalledWith(validDto);

    expect(result).toEqual(savedTrade);
  });

  it('should propagate trade creation errors', async () => {
    mockTradesService.create.mockRejectedValue(
      new Error('Failed to create trade'),
    );

    await expect(controller.create(validDto)).rejects.toThrow(
      'Failed to create trade',
    );
  });

  it('should amend and return an updated trade', async () => {
    const id = randomUUID();

    const dto: AmendTradeDto = {
      quantity: 200,
    };

    const updatedTrade = {
      ...generateTrades(1)[0]!,
      id,
      quantity: 200,
      status: TradeStatus.ACTIVE,
    };

    mockTradesService.amend.mockResolvedValue(updatedTrade);

    const result = await controller.amend(id, dto);

    expect(mockTradesService.amend).toHaveBeenCalledWith(id, dto);

    expect(result).toEqual(updatedTrade);
  });

  it('should propagate ConflictException when amending a cancelled trade', async () => {
    const id = randomUUID();

    mockTradesService.amend.mockRejectedValue(
      new ConflictException('Cancelled trades cannot be amended'),
    );

    await expect(controller.amend(id, { quantity: 200 })).rejects.toThrow(
      ConflictException,
    );
  });

  it('should cancel and return the cancelled trade', async () => {
    const id = randomUUID();

    const cancelledTrade = {
      ...generateTrades(1)[0]!,
      id,
      status: TradeStatus.CANCELLED,
    };

    mockTradesService.cancel.mockResolvedValue(cancelledTrade);

    const result = await controller.cancel(id);

    expect(mockTradesService.cancel).toHaveBeenCalledWith(id);

    expect(result).toEqual(cancelledTrade);
  });

  it('should propagate ConflictException when trade is already cancelled', async () => {
    const id = randomUUID();

    mockTradesService.cancel.mockRejectedValue(
      new ConflictException('Trade is already cancelled'),
    );

    await expect(controller.cancel(id)).rejects.toThrow(ConflictException);
  });

  it.each([
    TradeEventType.CREATED,
    TradeEventType.AMENDED,
    TradeEventType.CANCELLED,
  ])('should transform %s into an SSE message', (type) => {
    const subject = new Subject<TradeEvent>();

    mockTradeEventsService.subscribe.mockReturnValue(subject.asObservable());

    const event: TradeEvent = {
      type,
      tradeId: randomUUID(),
    };

    const subscriber = vi.fn();

    const subscription = controller.events().subscribe(subscriber);

    subject.next(event);

    expect(mockTradeEventsService.subscribe).toHaveBeenCalledOnce();

    expect(subscriber).toHaveBeenCalledOnce();

    expect(subscriber).toHaveBeenCalledWith({
      type: 'trades-changed',
      data: event,
    });

    subscription.unsubscribe();
  });
});
