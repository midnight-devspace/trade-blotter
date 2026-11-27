import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Trade } from '../entities/trade.entity.js';
import { TradeSeederService } from './trade-seeder.service.js';

describe('TradeSeederService', () => {
  let service: TradeSeederService;

  const mockRepository = {
    count: vi.fn(),
    insert: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module = await Test.createTestingModule({
      providers: [
        TradeSeederService,
        {
          provide: getRepositoryToken(Trade),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get(TradeSeederService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should seed 500 trades when the database is empty', async () => {
    mockRepository.count.mockResolvedValue(0);
    mockRepository.insert.mockResolvedValue({});

    await service.seed();

    expect(mockRepository.count).toHaveBeenCalledTimes(1);
    expect(mockRepository.insert).toHaveBeenCalledTimes(1);

    const insertedTrades = mockRepository.insert.mock.calls[0][0];

    expect(insertedTrades).toHaveLength(500);
  });

  it('should skip seeding when trades already exist', async () => {
    mockRepository.count.mockResolvedValue(500);

    await service.seed();

    expect(mockRepository.count).toHaveBeenCalledTimes(1);
    expect(mockRepository.insert).not.toHaveBeenCalled();
  });

  it('should propagate an error when counting trades fails', async () => {
    mockRepository.count.mockRejectedValue(
      new Error('Database connection failed'),
    );

    await expect(service.seed()).rejects.toThrow('Database connection failed');

    expect(mockRepository.insert).not.toHaveBeenCalled();
  });

  it('should propagate an error when inserting trades fails', async () => {
    mockRepository.count.mockResolvedValue(0);

    mockRepository.insert.mockRejectedValue(
      new Error('Database insertion failed'),
    );

    await expect(service.seed()).rejects.toThrow('Database insertion failed');
  });
});
