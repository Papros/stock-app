import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'grossCalc',
  standalone: true,
})
export class GrossCalcPipe implements PipeTransform {
  transform(value: number | null | undefined, vatRate: number = 0.23): number {
    if (value == null || !Number.isFinite(value)) {
      return 0;
    }

    return value * (1 + vatRate);
  }
}
