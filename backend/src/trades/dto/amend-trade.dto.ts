import { PartialType } from '@nestjs/mapped-types';
import { CreateTradeDto } from './create-trade.dto.js';

export class AmendTradeDto extends PartialType(CreateTradeDto, {
  skipNullProperties: false,
}) {}
