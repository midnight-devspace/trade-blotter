import { TradeSide } from '../enums/trade-side.enum.js';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  Matches,
  IsInt,
  IsNumber,
  IsPositive,
  Max,
  ValidateIf,
  IsISO8601,
  IsEnum,
} from 'class-validator';

export class CreateTradeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @Matches(/\S/)
  symbol!: string;

  @IsInt()
  @IsPositive()
  @Max(2147483647)
  quantity!: number;

  @IsNumber({
    allowNaN: false,
    allowInfinity: false,
    maxDecimalPlaces: 4,
  })
  @IsPositive()
  @Max(999999999999.9999)
  price!: number;

  @IsEnum(TradeSide)
  side!: TradeSide;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Matches(/\S/)
  trader!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Matches(/\S/)
  book!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Matches(/\S/)
  counterparty!: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsISO8601({
    strict: true,
    strictSeparator: true,
  })
  tradeDate?: string;
}
