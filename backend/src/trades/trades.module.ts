import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Trade } from './entities/trade.entity.js';
import { TradeSeederService } from './seeds/trade-seeder.service.js';
import { TradesService } from './trades.service.js';
import { TradesController } from './trades.controller.js';
import { TradeEventsService } from './events/trade-events.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Trade])],
  providers: [TradeSeederService, TradesService, TradeEventsService],
  controllers: [TradesController],
})
export class TradesModule {}
