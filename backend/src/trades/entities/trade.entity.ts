import { Entity, PrimaryGeneratedColumn, Column, Check } from 'typeorm';
import { TradeSide } from '../enums/trade-side.enum.js';
import { TradeStatus } from '../enums/trade-status.enum.js';

@Entity('trades')
@Check('chk_trade_side', `"side" IN ('BUY', 'SELL')`)
@Check('chk_trade_status', `"status" IN ('ACTIVE', 'CANCELLED')`)
@Check('chk_trade_quantity', '"quantity" > 0')
@Check('chk_trade_price', '"price" > 0')
export class Trade {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 20 })
  symbol!: string;

  @Column({ type: 'integer' }) // number and integer are equivalent in TypeORM, but integer is more explicit for database schema
  quantity!: number;

  @Column({ type: 'varchar', length: 100 })
  trader!: string;

  @Column({ type: 'varchar', length: 100 })
  book!: string;

  @Column({ type: 'varchar', length: 100 })
  counterparty!: string;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 4,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number(value),
    },
  })
  price!: number;

  @Column({
    type: 'varchar',
    length: 4,
  })
  side!: TradeSide;

  @Column({
    type: 'varchar',
    length: 10,
    default: TradeStatus.ACTIVE,
  })
  status!: TradeStatus;

  @Column({
    name: 'trade_date',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  tradeDate!: Date;
}
