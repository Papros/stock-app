import { ChangeDetectionStrategy, Component, input, Input } from '@angular/core';

export interface PieChartSlice {
  label: string;
  value: number;
}

@Component({
  selector: 'app-pie-chart',
  imports: [],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pie-chart.component.html',
  styleUrl: './pie-chart.component.scss',
})
export class PieChart {
  chartData = input<PieChartSlice[]>([]);
}
