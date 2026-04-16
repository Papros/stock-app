import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { StockItem } from '@core/models/stock.interface';
import { TableModule } from 'primeng/table';
import { DecimalPipe } from '@angular/common';
import { GrossCalcPipe } from '@shared/pipes/gross-calc.pipe';

@Component({
  selector: 'app-stock-table',
  imports: [TableModule, DecimalPipe, GrossCalcPipe],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-table.component.html',
  styleUrl: './stock-table.component.scss',
})
export class StockTable {
  stocks = input<StockItem[]>([]);
}
