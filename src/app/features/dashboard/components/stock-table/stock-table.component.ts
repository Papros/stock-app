import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-stock-table',
  imports: [],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-table.component.html',
  styleUrl: './stock-table.component.scss',
})
export class StockTable {}
