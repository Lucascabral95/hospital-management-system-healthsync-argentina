import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { UiCardComponent } from '../../../shared/components/ui/card/card.component';

export type KpiTrend = 'up' | 'down' | 'flat';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-kpi-delta-card',
  standalone: true,
  imports: [UiCardComponent],
  templateUrl: './kpi-delta-card.component.html',
})
export class KpiDeltaCardComponent {
  label = input.required<string>();
  value = input.required<number>();
  deltaPct = input.required<number>();
  suffix = input<string>('');
  /** true cuando que la métrica suba es negativo (ej. ausentismo, cancelaciones). */
  invert = input<boolean>(false);

  trend = computed<KpiTrend>(() => {
    if (this.deltaPct() > 0) return 'up';
    if (this.deltaPct() < 0) return 'down';
    return 'flat';
  });

  isPositive = computed<boolean>(() => {
    const trend = this.trend();
    if (trend === 'flat') return true;
    const isUp = trend === 'up';
    return this.invert() ? !isUp : isUp;
  });

  trendIcon = computed<string>(() => {
    switch (this.trend()) {
      case 'up':
        return 'fa-solid fa-arrow-trend-up';
      case 'down':
        return 'fa-solid fa-arrow-trend-down';
      default:
        return 'fa-solid fa-minus';
    }
  });

  trendClass = computed<string>(() => {
    if (this.trend() === 'flat') return 'text-muted';
    return this.isPositive() ? 'text-success' : 'text-error';
  });
}
