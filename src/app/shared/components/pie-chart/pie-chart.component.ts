import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  input,
  Input,
  OnInit,
} from '@angular/core';
import { ChartModule } from 'primeng/chart';

export interface PieChartSlice {
  label: string;
  value: number;
}

@Component({
  selector: 'app-pie-chart',
  imports: [ChartModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pie-chart.component.html',
  styleUrl: './pie-chart.component.scss',
})
export class PieChart {
  data = input<PieChartSlice[]>([]);

  readonly chartData = computed(() => ({
    labels: this.data().map((x) => x.label),
    datasets: [
      {
        data: this.data().map((x) => x.value),
      },
    ],
  }));

  options = {
    animation: {
      duration: 10,
    },
    plugins: {
      legend: {
        labels: {
          usePointStyle: true,
        },
      },
    },
  };
}
