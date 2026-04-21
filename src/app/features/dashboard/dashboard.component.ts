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
import { catchError, EMPTY, finalize, tap } from 'rxjs';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DatePipe } from '@angular/common';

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
    TagModule,
    TooltipModule,
    DatePipe,
  ],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class Dashboard implements OnInit {
  private readonly stockService = inject(StockService);
  protected readonly wsService = inject(StockWebsocketService);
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
    this.loadData();

    this.wsService.messages$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((msg) => {
      if (msg.type === 'price_update') {
        this.stateService.applyUpdate(msg.data ?? []);
      }
    });
  }

  toggleWS() {
    //samo toggle emogłoby być w serwisie, ale musimy zrobić wczesniej update z rest
    if (this.wsService.state() === 'connected' || this.wsService.state() === 'connecting') {
      this.wsService.disconnect();
    } else {
      this.loadData();
    }
  }

  loadData() {
    // Temat race condition
    /* najprostsze rozwiąznie: 
    connect dopiero po obsłudze REST, obsługa REST przez applyUpdate nie rozwiązuje RC (zaproponowałem to na szybko na rozmowie), bo dalej response rest nadpisuje dane 
    można ew. skorzystać z combineLatest, albo implementować buffor w serwisie */

    this.stockService
      .getStocks()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Błąd',
            detail: err.error?.message ?? 'Nie udało się załadować danych',
          });

          return EMPTY;
        }),
      )
      .subscribe((res) => {
        if (res.data) {
          this.stateService.setStocks(res.data ?? []);
          this.wsService.connect();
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
