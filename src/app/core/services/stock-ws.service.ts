import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@environment';
import { Observable, retry, shareReplay, timer } from 'rxjs';
import { StockItem, WsMessage } from '../models/stock.interface';

@Injectable({ providedIn: 'root' })
export class StockWebsocketService {
  private readonly wsUrl = environment.wsUrl;

  connect(): Observable<WsMessage<StockItem>> {
    return new Observable<WsMessage<StockItem>>((observer) => {
      const websocket = new WebSocket(this.wsUrl);
      websocket.onmessage = ({ data }) => observer.next(JSON.parse(data));
      websocket.onerror = (e) => observer.error(e);
      websocket.onclose = () => observer.complete();
      return () => websocket.close();
    }).pipe(
      retry({
        delay: (_, retryCount) => timer(Math.min(1000 * 2 ** retryCount, 30000)),
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  }
}
