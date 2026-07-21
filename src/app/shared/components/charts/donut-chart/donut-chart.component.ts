import { Component, computed, input, signal, ChangeDetectionStrategy } from '@angular/core';

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutArc extends DonutSegment {
  dashArray: string;
  dashOffset: number;
  percentage: number;
}

const RADIUS = 70;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SEGMENT_GAP = 4;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-donut-chart',
  standalone: true,
  templateUrl: './donut-chart.component.html',
})
export class UiDonutChartComponent {
  data = input<DonutSegment[]>([]);
  totalLabel = input<string>('Total');
  emptyMessage = input<string>('Sin datos todavía.');

  readonly radius = RADIUS;

  hoveredIndex = signal<number | null>(null);

  total = computed(() => this.data().reduce((sum, segment) => sum + segment.value, 0));

  arcs = computed<DonutArc[]>(() => {
    const total = this.total();
    if (total <= 0) return [];

    let offset = 0;
    return this.data().map((segment) => {
      const fraction = segment.value / total;
      const length = Math.max(fraction * CIRCUMFERENCE - SEGMENT_GAP, 0);
      const arc: DonutArc = {
        ...segment,
        dashArray: `${length} ${CIRCUMFERENCE - length}`,
        dashOffset: -offset,
        percentage: Math.round(fraction * 100),
      };
      offset += fraction * CIRCUMFERENCE;
      return arc;
    });
  });

  hovered = computed<DonutArc | null>(() => {
    const index = this.hoveredIndex();
    if (index === null) return null;
    return this.arcs()[index] ?? null;
  });

  onHover(index: number): void {
    this.hoveredIndex.set(index);
  }

  onLeave(): void {
    this.hoveredIndex.set(null);
  }
}
