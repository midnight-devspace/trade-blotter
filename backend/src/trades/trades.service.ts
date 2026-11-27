import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Trade } from './entities/trade.entity.js';
import type { CreateTradeDto } from './dto/create-trade.dto.js';
import { TradeStatus } from './enums/trade-status.enum.js';
import type { AmendTradeDto } from './dto/amend-trade.dto.js';
import { TradeEventsService } from './events/trade-events.service.js';
import { TradeEventType } from './enums/trade-event-type.enum.js';

@Injectable()
export class TradesService {
  constructor(
    @InjectRepository(Trade)
    private readonly tradeRepository: Repository<Trade>,
    private readonly tradeEventsService: TradeEventsService,
  ) {}

  async findAll(): Promise<Trade[]> {
    return this.tradeRepository.find({
      order: {
        tradeDate: 'DESC',
        id: 'ASC',
      },
    });
  }

  async findById(id: string): Promise<Trade> {
    const trade = await this.tradeRepository.findOneBy({ id });

    if (!trade) {
      throw new NotFoundException(`Trade ${id} not found`);
    }

    return trade;
  }

  async create(dto: CreateTradeDto): Promise<Trade> {
    const trade = this.tradeRepository.create({
      ...dto,
      status: TradeStatus.ACTIVE,
      tradeDate: dto.tradeDate ? new Date(dto.tradeDate) : undefined,
    });

    const savedTrade = await this.tradeRepository.save(trade);

    this.tradeEventsService.publish({
      type: TradeEventType.CREATED,
      tradeId: savedTrade.id,
    });

    return savedTrade;
  }

  async amend(id: string, dto: AmendTradeDto): Promise<Trade> {
    const hasChanges = Object.values(dto).some((value) => value !== undefined);

    if (!hasChanges) {
      throw new BadRequestException('At least one field must be provided');
    }

    const result = await this.tradeRepository
      .createQueryBuilder()
      .update(Trade)
      .set({
        ...dto,
        tradeDate: dto.tradeDate ? new Date(dto.tradeDate) : undefined,
      })
      .where('id = :id', { id })
      .andWhere('status = :status', {
        status: TradeStatus.ACTIVE,
      })
      .execute();

    if (result.affected === 0) {
      await this.findById(id);
      throw new ConflictException('Cancelled trades cannot be amended');
    }

    this.tradeEventsService.publish({
      type: TradeEventType.AMENDED,
      tradeId: id,
    });

    return this.findById(id);
  }

  async cancel(id: string): Promise<Trade> {
    const result = await this.tradeRepository
      .createQueryBuilder()
      .update(Trade)
      .set({
        status: TradeStatus.CANCELLED,
      })
      .where('id = :id', { id })
      .andWhere('status = :status', {
        status: TradeStatus.ACTIVE,
      })
      .execute();

    if (result.affected === 0) {
      await this.findById(id);
      throw new ConflictException('Trade is already cancelled');
    }

    this.tradeEventsService.publish({
      type: TradeEventType.CANCELLED,
      tradeId: id,
    });

    return this.findById(id);
  }
}
