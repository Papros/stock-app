import { Injectable, signal } from '@angular/core';
import { environment } from '@environment';
import { Observable, retry, shareReplay, timer, Subject, Subscription } from 'rxjs';
import { StockItem, WsMessage, WsState } from '../models/stock.interface';

@Injectable({ providedIn: 'root' })
export class StockWebsocketService {
  private readonly wsUrl = environment.wsUrl;
  private readonly retryCount = environment.retryCounter;

  private readonly _state = signal<WsState>('disconnected');
  readonly state = this._state.asReadonly();

  private readonly _lastMessage = signal<number | null>(null);
  readonly lastMessage = this._lastMessage.asReadonly();

  private subscription: Subscription | null = null;

  private readonly _messages$ = new Subject<WsMessage<StockItem>>();
  readonly messages$ = this._messages$.asObservable();

  connect() {
    if (this.subscription) return;

    this._state.set('connecting');

    this.subscription = new Observable<WsMessage<StockItem>>((observer) => {
      const websocket = new WebSocket(this.wsUrl);

      websocket.onopen = () => {
        this._state.set('connected');
      };

      websocket.onmessage = ({ data }) => {
        try {
          return observer.next(JSON.parse(data));
        } catch (e) {
          console.error('onmessage: Invalid WS msg');
        }
      };

      websocket.onerror = (e) => {
        this._state.set('error');
        console.error('onError: ERROR WS: ', e);
        observer.error(e);
      };

      websocket.onclose = () => {
        this._state.set('disconnected');
        this._lastMessage.set(null);
        observer.complete();
      };
      return () => websocket.close();
    })
      .pipe(
        retry({
          delay: (_, retryCount) => {
            this._state.set('connecting');
            return timer(Math.min(1000 * 2 ** retryCount, 30000));
          },
          resetOnSuccess: true,
          count: this.retryCount ?? 5,
        }),
        shareReplay({ bufferSize: 1, refCount: true }),
      )
      .subscribe({
        next: (msg) => {
          this._messages$.next(msg);
          this._lastMessage.set(Date.now());
        },
      });
  }

  disconnect() {
    this.subscription?.unsubscribe();
    this.subscription = null;
  }
}
