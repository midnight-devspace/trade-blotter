import { Test, TestingModule } from '@nestjs/testing';
import { TradeEventsService } from './trade-events.service.js';
import { TradeEventType } from '../enums/trade-event-type.enum.js';
import type { TradeEvent } from './trade-event.interface.js';
import { randomUUID } from 'node:crypto';

describe('TradeEventsService', () => {
  let service: TradeEventsService;
  let event: TradeEvent;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TradeEventsService],
    }).compile();

    service = module.get<TradeEventsService>(TradeEventsService);

    event = {
      type: TradeEventType.CREATED,
      tradeId: randomUUID(),
    };
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should deliver a published event to a subscriber', () => {
    const subscriber = vi.fn();

    const subscription = service.subscribe().subscribe(subscriber);

    service.publish(event);

    expect(subscriber).toHaveBeenCalledOnce();
    expect(subscriber).toHaveBeenCalledWith(event);

    subscription.unsubscribe();
  });

  it('should broadcast an event to multiple subscribers', () => {
    const subscriberA = vi.fn();
    const subscriberB = vi.fn();

    const subscriptionA = service.subscribe().subscribe(subscriberA);
    const subscriptionB = service.subscribe().subscribe(subscriberB);

    service.publish(event);

    expect(subscriberA).toHaveBeenCalledWith(event);
    expect(subscriberB).toHaveBeenCalledWith(event);

    subscriptionA.unsubscribe();
    subscriptionB.unsubscribe();
  });

  it('should stop delivering events after unsubscribe', () => {
    const subscriber = vi.fn();

    const subscription = service.subscribe().subscribe(subscriber);

    subscription.unsubscribe();

    service.publish(event);

    expect(subscriber).not.toHaveBeenCalled();
  });

  it('should not replay events to late subscribers', () => {
    service.publish(event);

    const subscriber = vi.fn();
    const subscription = service.subscribe().subscribe(subscriber);

    expect(subscriber).not.toHaveBeenCalled();

    subscription.unsubscribe();
  });
});
