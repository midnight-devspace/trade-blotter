import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Trade } from './entities/trade.entity.js';
import { TradesService } from './trades.service.js';
import { generateTrades } from './seeds/trade.generator.js';
import {
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { CreateTradeDto } from './dto/create-trade.dto.js';
import { TradeSide } from './enums/trade-side.enum.js';
import { TradeStatus } from './enums/trade-status.enum.js';
import { TradeEventsService } from './events/trade-events.service.js';
import { TradeEventType } from './enums/trade-event-type.enum.js';

describe('TradesService', () => {
  let service: TradesService;

  const validDto: CreateTradeDto = {
    symbol: 'AAPL',
    quantity: 100,
    price: 227.45,
    side: TradeSide.BUY,
    trader: 'JSMITH',
    book: 'EQUITIES_US',
    counterparty: 'Goldman Sachs',
    tradeDate: '2026-11-26T09:15:23Z',
  };

  const mockRepository = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    createQueryBuilder: vi.fn(),
  };

  const mockQueryBuilder = {
    update: vi.fn(),
    set: vi.fn(),
    where: vi.fn(),
    andWhere: vi.fn(),
    execute: vi.fn(),
  };

  const mockTradeEventsService = {
    publish: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

    mockQueryBuilder.update.mockReturnThis();
    mockQueryBuilder.set.mockReturnThis();
    mockQueryBuilder.where.mockReturnThis();
    mockQueryBuilder.andWhere.mockReturnThis();

    const module = await Test.createTestingModule({
      providers: [
        TradesService,
        {
          provide: getRepositoryToken(Trade),
          useValue: mockRepository,
        },
        {
          provide: TradeEventsService,
          useValue: mockTradeEventsService,
        },
      ],
    }).compile();

    service = module.get(TradesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // get tests
  it('should return all trades', async () => {
    const trades = generateTrades(3).map((trade, index) => ({
      ...trade,
      id: `trade-${index + 1}`,
    }));

    mockRepository.find.mockResolvedValue(trades);

    const result = await service.findAll();

    expect(result).toEqual(trades);

    expect(mockRepository.find).toHaveBeenCalledWith({
      order: {
        tradeDate: 'DESC',
        id: 'ASC',
      },
    });
  });

  it('should return an empty array when no trades exist', async () => {
    mockRepository.find.mockResolvedValue([]);

    const result = await service.findAll();

    expect(result).toEqual([]);
  });

  it('should propagate database errors', async () => {
    mockRepository.find.mockRejectedValue(
      new Error('Database connection failed'),
    );

    await expect(service.findAll()).rejects.toThrow(
      'Database connection failed',
    );
  });

  it('should return trade by id', async () => {
    const trade = {
      id: 'trade-1',
      symbol: 'AAPL',
      quantity: 100,
      price: 150.0,
    };

    mockRepository.findOneBy.mockResolvedValue(trade);

    const result = await service.findById('trade-1');

    expect(result).toEqual(trade);

    expect(mockRepository.findOneBy).toHaveBeenCalledWith({ id: 'trade-1' });
  });

  it('should throw NotFoundException when trade does not exist', async () => {
    const id = randomUUID();

    mockRepository.findOneBy.mockResolvedValue(null);

    await expect(service.findById(id)).rejects.toThrow(NotFoundException);
  });

  it('should propagate errors when finding a trade by ID fails', async () => {
    mockRepository.findOneBy.mockRejectedValue(
      new Error('Database connection failed'),
    );

    await expect(service.findById(randomUUID())).rejects.toThrow(
      'Database connection failed',
    );
  });

  // save/create tests
  it('should create and save a new trade', async () => {
    const trade = {
      ...validDto,
      status: TradeStatus.ACTIVE,
      tradeDate: new Date(validDto.tradeDate!),
    };

    const savedTrade = {
      ...trade,
      id: randomUUID(),
    };

    mockRepository.create.mockReturnValue(trade);
    mockRepository.save.mockResolvedValue(savedTrade);

    const result = await service.create(validDto);

    expect(mockTradeEventsService.publish).toHaveBeenCalledOnce();

    expect(mockTradeEventsService.publish).toHaveBeenCalledWith({
      type: TradeEventType.CREATED,
      tradeId: savedTrade.id,
    });

    expect(mockRepository.create).toHaveBeenCalledWith(trade);
    expect(mockRepository.save).toHaveBeenCalledWith(trade);
    expect(result).toEqual(savedTrade);
  });

  it('should allow database default when tradeDate is omitted', async () => {
    const dto = {
      ...validDto,
      tradeDate: undefined,
    };

    const trade = {
      ...dto,
      status: TradeStatus.ACTIVE,
    };

    const savedTrade = {
      ...trade,
      id: randomUUID(),
      tradeDate: new Date(),
    };

    mockRepository.create.mockReturnValue(trade);
    mockRepository.save.mockResolvedValue(savedTrade);

    const result = await service.create(dto);

    expect(mockTradeEventsService.publish).toHaveBeenCalledOnce();

    expect(mockTradeEventsService.publish).toHaveBeenCalledWith({
      type: TradeEventType.CREATED,
      tradeId: savedTrade.id,
    });

    expect(mockRepository.create).toHaveBeenCalledWith(trade);
    expect(mockRepository.save).toHaveBeenCalledWith(trade);
    expect(result).toEqual(savedTrade);
  });

  it('should propagate an error when saving a trade fails', async () => {
    const trade = {
      ...validDto,
      status: TradeStatus.ACTIVE,
      tradeDate: new Date(validDto.tradeDate!),
    };

    mockRepository.create.mockReturnValue(trade);

    mockRepository.save.mockRejectedValue(
      new Error('Database insertion failed'),
    );

    await expect(service.create(validDto)).rejects.toThrow(
      'Database insertion failed',
    );

    expect(mockTradeEventsService.publish).not.toHaveBeenCalled();
  });

  // amend tests

  it('should reject an empty amendment request', async () => {
    await expect(service.amend(randomUUID(), {})).rejects.toThrow(
      BadRequestException,
    );

    expect(mockRepository.createQueryBuilder).not.toHaveBeenCalled();

    expect(mockTradeEventsService.publish).not.toHaveBeenCalled();
  });

  it('should amend an active trade', async () => {
    const trade = {
      ...generateTrades(1)[0]!,
      id: randomUUID(),
      status: TradeStatus.ACTIVE,
    };

    const dto = {
      quantity: 200,
    };

    const updatedTrade = {
      ...trade,
      ...dto,
    };

    mockQueryBuilder.execute.mockResolvedValue({
      affected: 1,
    });

    mockRepository.findOneBy.mockResolvedValue(updatedTrade);

    const result = await service.amend(trade.id, dto);

    expect(mockTradeEventsService.publish).toHaveBeenCalledOnce();

    expect(mockTradeEventsService.publish).toHaveBeenCalledWith({
      type: TradeEventType.AMENDED,
      tradeId: result.id,
    });

    expect(mockQueryBuilder.update).toHaveBeenCalledWith(Trade);

    expect(mockQueryBuilder.set).toHaveBeenCalledWith({
      quantity: 200,
      tradeDate: undefined,
    });

    expect(mockQueryBuilder.where).toHaveBeenCalledWith('id = :id', {
      id: trade.id,
    });

    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('status = :status', {
      status: TradeStatus.ACTIVE,
    });

    expect(mockQueryBuilder.execute).toHaveBeenCalledTimes(1);

    expect(mockRepository.findOneBy).toHaveBeenCalledWith({
      id: trade.id,
    });

    expect(result).toEqual(updatedTrade);
  });

  it('should throw NotFoundException when amending a non-existing trade', async () => {
    const id = randomUUID();

    mockQueryBuilder.execute.mockResolvedValue({
      affected: 0,
    });

    mockRepository.findOneBy.mockResolvedValue(null);

    await expect(service.amend(id, { quantity: 200 })).rejects.toThrow(
      NotFoundException,
    );

    expect(mockTradeEventsService.publish).not.toHaveBeenCalled();

    expect(mockRepository.findOneBy).toHaveBeenCalledWith({
      id,
    });
  });

  it('should reject amendment of a cancelled trade', async () => {
    const trade = {
      ...generateTrades(1)[0]!,
      id: randomUUID(),
      status: TradeStatus.CANCELLED,
    };

    mockQueryBuilder.execute.mockResolvedValue({
      affected: 0,
    });

    mockRepository.findOneBy.mockResolvedValue(trade);

    await expect(service.amend(trade.id, { quantity: 200 })).rejects.toThrow(
      ConflictException,
    );

    expect(mockTradeEventsService.publish).not.toHaveBeenCalled();
  });

  it('should convert tradeDate when amending a trade', async () => {
    const tradeDate = '2026-11-26T09:15:23Z';

    const trade = {
      ...generateTrades(1)[0]!,
      id: randomUUID(),
      status: TradeStatus.ACTIVE,
      tradeDate: new Date(tradeDate),
    };

    mockQueryBuilder.execute.mockResolvedValue({
      affected: 1,
    });

    mockRepository.findOneBy.mockResolvedValue(trade);

    const result = await service.amend(trade.id, {
      tradeDate,
    });

    expect(mockTradeEventsService.publish).toHaveBeenCalledOnce();

    expect(mockTradeEventsService.publish).toHaveBeenCalledWith({
      type: TradeEventType.AMENDED,
      tradeId: trade.id,
    });

    expect(mockQueryBuilder.set).toHaveBeenCalledWith({
      tradeDate: new Date(tradeDate),
    });

    expect(result).toEqual(trade);
  });

  it('should propagate errors when amending a trade fails', async () => {
    mockQueryBuilder.execute.mockRejectedValue(
      new Error('Database update failed'),
    );

    await expect(
      service.amend(randomUUID(), { quantity: 200 }),
    ).rejects.toThrow('Database update failed');

    expect(mockTradeEventsService.publish).not.toHaveBeenCalled();

    expect(mockRepository.findOneBy).not.toHaveBeenCalled();
  });

  // cancel tests

  it('should cancel an active trade', async () => {
    const trade = {
      ...generateTrades(1)[0]!,
      id: randomUUID(),
      status: TradeStatus.ACTIVE,
    };

    const cancelledTrade = {
      ...trade,
      status: TradeStatus.CANCELLED,
    };

    mockQueryBuilder.execute.mockResolvedValue({
      affected: 1,
    });

    mockRepository.findOneBy.mockResolvedValue(cancelledTrade);

    const result = await service.cancel(trade.id);

    expect(mockTradeEventsService.publish).toHaveBeenCalledOnce();

    expect(mockTradeEventsService.publish).toHaveBeenCalledWith({
      type: TradeEventType.CANCELLED,
      tradeId: trade.id,
    });

    expect(mockQueryBuilder.update).toHaveBeenCalledWith(Trade);

    expect(mockQueryBuilder.set).toHaveBeenCalledWith({
      status: TradeStatus.CANCELLED,
    });

    expect(mockQueryBuilder.where).toHaveBeenCalledWith('id = :id', {
      id: trade.id,
    });

    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('status = :status', {
      status: TradeStatus.ACTIVE,
    });

    expect(mockQueryBuilder.execute).toHaveBeenCalledTimes(1);

    expect(mockRepository.findOneBy).toHaveBeenCalledWith({
      id: trade.id,
    });

    expect(result).toEqual(cancelledTrade);
  });

  it('should throw NotFoundException when cancelling a non-existing trade', async () => {
    const id = randomUUID();

    mockQueryBuilder.execute.mockResolvedValue({
      affected: 0,
    });

    mockRepository.findOneBy.mockResolvedValue(null);

    await expect(service.cancel(id)).rejects.toThrow(NotFoundException);

    expect(mockRepository.findOneBy).toHaveBeenCalledWith({
      id,
    });

    expect(mockTradeEventsService.publish).not.toHaveBeenCalled();
  });

  it('should reject cancellation of an already cancelled trade', async () => {
    const trade = {
      ...generateTrades(1)[0]!,
      id: randomUUID(),
      status: TradeStatus.CANCELLED,
    };

    mockQueryBuilder.execute.mockResolvedValue({
      affected: 0,
    });

    mockRepository.findOneBy.mockResolvedValue(trade);

    await expect(service.cancel(trade.id)).rejects.toThrow(ConflictException);

    expect(mockTradeEventsService.publish).not.toHaveBeenCalled();
  });

  it('should propagate errors when cancelling a trade fails', async () => {
    mockQueryBuilder.execute.mockRejectedValue(
      new Error('Database cancellation failed'),
    );

    await expect(service.cancel(randomUUID())).rejects.toThrow(
      'Database cancellation failed',
    );

    expect(mockRepository.findOneBy).not.toHaveBeenCalled();

    expect(mockTradeEventsService.publish).not.toHaveBeenCalled();
  });
});
