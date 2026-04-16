import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { StockTable } from './components/stock-table/stock-table.component';
import { AddStockDialogTable } from './components/add-stock-dialog/add-stock-dialog.component';
import { PieChart } from '@shared/components/pie-chart';
import { StockService } from '@core/services/stock.service';
import { StockWebsocketService } from '@core/services/stock-ws.service';
import { StockStateService } from '@core/services/stock-state.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { take } from 'rxjs';
import { StockItem } from '@core/models/stock.interface';

@Component({
  selector: 'app-dashboard',
  imports: [StockTable, AddStockDialogTable, PieChart],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class Dashboard implements OnInit {
  private readonly stockService = inject(StockService);
  private readonly wsService = inject(StockWebsocketService);
  private readonly stateService = inject(StockStateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly stocks$ = this.stateService.stocks;

  ngOnInit(): void {
    this.stockService
      .getStocks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (data.data) {
          this.stateService.setStocks(data?.data);
          console.log('getStocks: ', data);
        }
      });

    this.wsService
      .connect()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((msg) => {
        if (msg.type === 'price_update' && msg.data) {
          this.stateService.applyUpdate(msg.data);
        }
      });
  }

  onStockAdded(payload: { companyName: string; shares: number }) {
    this.stockService
      .saveStock(payload)
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
