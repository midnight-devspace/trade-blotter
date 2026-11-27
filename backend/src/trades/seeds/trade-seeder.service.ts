import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Trade } from '../entities/trade.entity.js';
import { generateTrades } from './trade.generator.js';

@Injectable()
export class TradeSeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(TradeSeederService.name);

  constructor(
    @InjectRepository(Trade)
    private readonly tradeRepository: Repository<Trade>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seed();
  }

  async seed(): Promise<void> {
    const count = await this.tradeRepository.count();

    if (count > 0) {
      this.logger.log('Trades already exist. Skipping seeding.');
      return;
    }

    const trades = generateTrades(500);

    await this.tradeRepository.insert(trades);

    this.logger.log(`Successfully seeded ${trades.length} trades.`);
  }
}
