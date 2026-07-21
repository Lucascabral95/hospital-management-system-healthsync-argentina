import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';

export type AvatarVariant = 'doctor' | 'neutral' | 'solid';
export type AvatarSize = 'sm' | 'md' | 'lg';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-avatar',
  standalone: true,
  templateUrl: './avatar.component.html',
})
export class UiAvatarComponent {
  initials = input.required<string>();
  variant = input<AvatarVariant>('neutral');
  size = input<AvatarSize>('md');

  sizeClass = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'w-8 h-8 text-xs';
      case 'lg':
        return 'w-14 h-14 text-lg';
      default:
        return 'w-10 h-10 text-sm';
    }
  });

  variantClass = computed(() => {
    switch (this.variant()) {
      case 'doctor':
        return 'bg-primary-soft text-primary';
      case 'solid':
        return 'bg-primary text-primary-content';
      default:
        return 'bg-neutral-soft text-base-content';
    }
  });
}
