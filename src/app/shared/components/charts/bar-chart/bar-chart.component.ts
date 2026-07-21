import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';

export interface BarDatum {
  label: string;
  value: number;
  color: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-bar-chart',
  standalone: true,
  templateUrl: './bar-chart.component.html',
})
export class UiBarChartComponent {
  data = input<BarDatum[]>([]);
  emptyMessage = input<string>('Sin datos todavía.');

  maxValue = computed(() => Math.max(1, ...this.data().map((item) => item.value)));

  widthFor(value: number): number {
    return (value / this.maxValue()) * 100;
  }
}
