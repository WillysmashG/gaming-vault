import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'cop',
  standalone: true,
})
export class CopPipe implements PipeTransform {
  // Tasa de cambio USD -> COP (ajústala al valor que quieras)
  private readonly rate = 4100;

  transform(value: string | number): string {
    const usd = typeof value === 'number'
      ? value
      : parseFloat(String(value).replace(/[^0-9.]/g, '')) || 0;
    const cop = Math.round(usd * this.rate);
    return '$' + cop.toLocaleString('es-CO') + ' COP';
  }
}