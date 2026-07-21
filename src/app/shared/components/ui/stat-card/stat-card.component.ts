import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';

export type DeltaTone = 'up' | 'down' | 'neutral';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-stat-card',
  standalone: true,
  templateUrl: './stat-card.component.html',
})
export class UiStatCardComponent {
  label = input.required<string>();
  value = input.required<string | number>();
  deltaLabel = input<string | null>(null);
  deltaTone = input<DeltaTone>('neutral');

  deltaClass = computed(() => {
    switch (this.deltaTone()) {
      case 'up':
        return 'text-success';
      case 'down':
        return 'text-error';
      default:
        return 'text-muted';
    }
  });
}
