import { Component, computed, input } from '@angular/core';

export type BadgeStatus = 'pending' | 'in-progress' | 'completed' | 'danger' | 'neutral';

@Component({
  selector: 'ui-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
})
export class UiStatusBadgeComponent {
  status = input.required<BadgeStatus>();
  label = input.required<string>();

  badgeClass = computed(() => {
    switch (this.status()) {
      case 'in-progress':
        return 'badge-soft badge-warning';
      case 'completed':
        return 'badge-soft badge-success';
      case 'danger':
        return 'badge-soft badge-error';
      case 'pending':
      case 'neutral':
      default:
        return 'badge-soft badge-neutral';
    }
  });
}
