import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StockItem } from '../models/stock.interface';

@Injectable({ providedIn: 'root' })
export class StockStateService<T> {
  private readonly stocks$ = new BehaviorSubject<StockItem[]>([]);
  readonly stocks = this.stocks$.asObservable();

  setStocks(data: StockItem[]) {
    this.stocks$.next(data);
  }

  applyUpdate(update: StockItem[]) {
    console.log('stocks state: ', this.stocks$.getValue());
    const current = this.stocks$.getValue() ?? [];
    const merged = current.map((s) => {
      const updated = update.find((u) => u.id === s.id);
      return updated ? { ...s, ...updated } : s;
    });
    this.stocks$.next(merged);
  }
}
