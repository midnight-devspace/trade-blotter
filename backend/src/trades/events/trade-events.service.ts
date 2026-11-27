import { Injectable } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';
import type { TradeEvent } from './trade-event.interface.js';

@Injectable()
export class TradeEventsService {
  private readonly subject = new Subject<TradeEvent>();

  publish(event: TradeEvent): void {
    this.subject.next(event);
  }

  subscribe(): Observable<TradeEvent> {
    return this.subject.asObservable();
  }
}
