import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { NgStyle } from '@angular/common';

export type CardPadding = 'sm' | 'md' | 'lg';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-card',
  standalone: true,
  imports: [NgStyle],
  templateUrl: './card.component.html',
})
export class UiCardComponent {
  padding = input<CardPadding>('md');
  leftAccent = input<string | null>(null);

  paddingClass = computed(() => {
    switch (this.padding()) {
      case 'sm':
        return 'p-3';
      case 'lg':
        return 'p-6';
      default:
        return 'p-4';
    }
  });

  accentStyle = computed(() => {
    const color = this.leftAccent();
    return color ? { 'border-left-color': color, 'border-left-width': '3px' } : {};
  });
}
