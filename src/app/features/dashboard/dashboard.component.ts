import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { StockTable } from './components/stock-table/stock-table.component';
import { AddStockDialog } from './components/add-stock-dialog/add-stock-dialog.component';
import { PieChart, PieChartSlice } from '@shared/components/pie-chart';
import { StockService } from '@core/services/stock.service';
import { StockWebsocketService } from '@core/services/stock-ws.service';
import { StockStateService } from '@core/services/stock-state.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, tap } from 'rxjs';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-dashboard',
  imports: [
    StockTable,
    AddStockDialog,
    PieChart,
    CardModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    FormsModule,
  ],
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
  private readonly messageService = inject(MessageService);

  isDialogBusy = signal(false);
  isDialogVisible = signal(false);

  readonly stocks = this.stateService.stocks;

  readonly chartData = computed<PieChartSlice[]>(() =>
    this.stocks().map((s) => ({
      label: s.name,
      value: s.shares,
    })),
  );

  ngOnInit(): void {
    this.stockService
      .getStocks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => {
        if (res.data) {
          this.stateService.setStocks(res.data ?? []);
        }
      });

    this.wsService
      .connect()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((msg) => {
        if (msg.type === 'price_update') {
          this.stateService.applyUpdate(msg.data ?? []);
        }
      });
  }

  showDialog() {
    this.isDialogVisible.set(true);
  }

  onStockAdded(payload: { name: string; shares: number }) {
    this.isDialogBusy.set(true);

    this.stockService
      .saveStock(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isDialogBusy.set(false)),
      )
      .subscribe({
        next: (res) => {
          this.isDialogVisible.set(false);

          if (res.success) {
            this.messageService.add({
              severity: 'success',
              summary: 'Sukces',
              detail: 'Akcje zostały zapisane',
            });
          }
        },
        error: (res) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Błąd',
            detail: res.error?.message ?? 'Nie zapisano danych',
          });
        },
      });
  }
}
