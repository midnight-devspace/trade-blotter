import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Body,
  Patch,
  Sse,
} from '@nestjs/common';
import { TradesService } from './trades.service.js';
import type { Trade } from './entities/trade.entity.js';
import { CreateTradeDto } from './dto/create-trade.dto.js';
import { AmendTradeDto } from './dto/amend-trade.dto.js';
import type { MessageEvent } from '@nestjs/common';
import { map, type Observable } from 'rxjs';
import { TradeEventsService } from './events/trade-events.service.js';

@Controller('trades')
export class TradesController {
  constructor(
    private readonly tradesService: TradesService,
    private readonly tradeEventsService: TradeEventsService,
  ) {}

  @Sse('events')
  events(): Observable<MessageEvent> {
    return this.tradeEventsService.subscribe().pipe(
      map((event) => ({
        type: 'trades-changed',
        data: event,
      })),
    );
  }

  @Get()
  async findAll(): Promise<Trade[]> {
    return this.tradesService.findAll();
  }

  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string): Promise<Trade> {
    return this.tradesService.findById(id);
  }

  @Post()
  async create(@Body() dto: CreateTradeDto): Promise<Trade> {
    return this.tradesService.create(dto);
  }

  @Patch(':id')
  async amend(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AmendTradeDto,
  ): Promise<Trade> {
    return this.tradesService.amend(id, dto);
  }

  @Patch(':id/cancel')
  async cancel(@Param('id', ParseUUIDPipe) id: string): Promise<Trade> {
    return this.tradesService.cancel(id);
  }
}
