import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { UiAvatarComponent, AvatarVariant } from '../avatar/avatar.component';
import { UiStatusBadgeComponent, BadgeStatus } from '../status-badge/status-badge.component';

export type ListRowTrailing = 'chevron' | 'badge' | 'none';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-list-row',
  standalone: true,
  imports: [UiAvatarComponent, UiStatusBadgeComponent],
  templateUrl: './list-row.component.html',
})
export class UiListRowComponent {
  title = input.required<string>();
  subtitle = input<string | null>(null);
  initials = input<string | null>(null);
  avatarVariant = input<AvatarVariant>('neutral');
  trailingType = input<ListRowTrailing>('chevron');
  badgeStatus = input<BadgeStatus>('neutral');
  badgeLabel = input<string>('');

  rowClick = output<void>();
}
