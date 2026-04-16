import { Pipe, PipeTransform } from '@angular/core';

//Zgodnie z email, miało nie być ceny NETTO
@Pipe({
  name: 'netCalc',
  standalone: true,
})
export class NetCalcPipe implements PipeTransform {
  transform(value: number | null | undefined, vatRate: number = 0.23): number {
    if (value == null || !Number.isFinite(value)) {
      return 0;
    }

    return value / (1 + vatRate);
  }
}
