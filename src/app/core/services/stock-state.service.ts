import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StockItem } from '../models/stock.interface';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({ providedIn: 'root' })
export class StockStateService {
  private readonly _stocks$ = new BehaviorSubject<StockItem[]>([]);
  readonly stocks$ = this._stocks$.asObservable();

  readonly stocks = toSignal(this._stocks$, { initialValue: [] });

  setStocks(data: StockItem[]) {
    this._stocks$.next(data);
  }

  applyUpdate(update: StockItem[]) {
    const current = this._stocks$.getValue();
    const currentIds = new Set(current.map((s) => s.id));

    const merged = current.map((s) => {
      const updated = update.find((u) => u.id === s.id);
      return updated ? { ...s, ...updated } : s;
    });

    const newItems = update.filter((u) => !currentIds.has(u.id));
    this._stocks$.next([...merged, ...newItems]);
  }
}
