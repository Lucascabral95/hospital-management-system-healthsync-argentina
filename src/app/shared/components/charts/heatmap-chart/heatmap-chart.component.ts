import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';

export interface HeatmapCell {
  row: number;
  col: number;
  value: number;
}

const INTENSITY_CLASSES = [
  'bg-neutral-soft',
  'bg-primary/15',
  'bg-primary/30',
  'bg-primary/50',
  'bg-primary/70',
  'bg-primary',
];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-heatmap-chart',
  standalone: true,
  templateUrl: './heatmap-chart.component.html',
})
export class UiHeatmapChartComponent {
  cells = input<HeatmapCell[]>([]);
  rowLabels = input<string[]>([]);
  colLabels = input<string[]>([]);
  unitLabel = input<string>('turnos');
  emptyMessage = input<string>('Sin datos todavía.');

  legendClasses = INTENSITY_CLASSES.slice(1);

  private lookup = computed(() => {
    const map = new Map<string, number>();
    for (const cell of this.cells()) {
      map.set(`${cell.row}:${cell.col}`, cell.value);
    }
    return map;
  });

  maxValue = computed(() => Math.max(1, ...this.cells().map((cell) => cell.value)));

  gridTemplateColumns = computed(() => `auto repeat(${this.colLabels().length}, minmax(1.25rem, 1fr))`);

  valueAt(row: number, col: number): number {
    return this.lookup().get(`${row}:${col}`) ?? 0;
  }

  cellClass(value: number): string {
    if (value <= 0) return INTENSITY_CLASSES[0];
    const index = Math.min(
      INTENSITY_CLASSES.length - 1,
      Math.ceil((value / this.maxValue()) * (INTENSITY_CLASSES.length - 1)),
    );
    return INTENSITY_CLASSES[index];
  }

  cellTitle(row: number, col: number): string {
    const value = this.valueAt(row, col);
    return `${this.rowLabels()[row] ?? row} ${this.colLabels()[col] ?? col} · ${value} ${this.unitLabel()}`;
  }
}
