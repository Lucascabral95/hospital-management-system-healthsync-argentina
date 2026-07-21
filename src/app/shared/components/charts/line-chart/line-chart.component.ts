import { Component, computed, input, signal, ChangeDetectionStrategy } from '@angular/core';

export interface LineSeries {
  label: string;
  color: string;
  points: number[];
  fillArea?: boolean;
}

const WIDTH = 600;
const HEIGHT = 220;
const PADDING_LEFT = 34;
const PADDING_RIGHT = 12;
const PADDING_TOP = 12;
const PADDING_BOTTOM = 24;
const GRID_STEPS = 4;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-line-chart',
  standalone: true,
  templateUrl: './line-chart.component.html',
})
export class UiLineChartComponent {
  categories = input<string[]>([]);
  series = input<LineSeries[]>([]);
  emptyMessage = input<string>('Sin datos todavía.');

  readonly width = WIDTH;
  readonly height = HEIGHT;
  readonly plotTop = PADDING_TOP;
  readonly plotBottom = HEIGHT - PADDING_BOTTOM;
  readonly viewBox = `0 0 ${WIDTH} ${HEIGHT}`;

  private readonly plotWidth = WIDTH - PADDING_LEFT - PADDING_RIGHT;
  private readonly plotHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM;

  hoveredIndex = signal<number | null>(null);

  maxValue = computed(() => {
    const values = this.series().flatMap((s) => s.points);
    return Math.max(1, ...values);
  });

  gridLines = computed(() => {
    const max = this.maxValue();
    return Array.from({ length: GRID_STEPS + 1 }, (_, i) => {
      const value = Math.round((max / GRID_STEPS) * i);
      return { value, y: this.yFor(value) };
    });
  });

  xFor(index: number): number {
    const count = this.categories().length;
    if (count <= 1) return PADDING_LEFT + this.plotWidth / 2;
    return PADDING_LEFT + (index / (count - 1)) * this.plotWidth;
  }

  yFor(value: number): number {
    return PADDING_TOP + this.plotHeight - (value / this.maxValue()) * this.plotHeight;
  }

  linePath(series: LineSeries): string {
    return series.points.map((value, i) => `${i === 0 ? 'M' : 'L'} ${this.xFor(i)} ${this.yFor(value)}`).join(' ');
  }

  areaPath(series: LineSeries): string {
    if (series.points.length === 0) return '';
    const line = this.linePath(series);
    const baseline = PADDING_TOP + this.plotHeight;
    const lastX = this.xFor(series.points.length - 1);
    return `${line} L ${lastX} ${baseline} L ${this.xFor(0)} ${baseline} Z`;
  }

  onMove(event: MouseEvent): void {
    const count = this.categories().length;
    if (count === 0) return;

    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const ratio = this.width / rect.width;
    const localX = (event.clientX - rect.left) * ratio;
    const relative = (localX - PADDING_LEFT) / this.plotWidth;
    const index = Math.round(relative * (count - 1));

    this.hoveredIndex.set(Math.min(Math.max(index, 0), count - 1));
  }

  onLeave(): void {
    this.hoveredIndex.set(null);
  }
}
