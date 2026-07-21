import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { DashboardRole } from '../nav-config';
import { NotificationBellComponent } from '../../../../notifications/components/notification-bell/notification-bell.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'desktop-header',
  standalone: true,
  imports: [NotificationBellComponent],
  templateUrl: './desktop-header.component.html',
})
export class DesktopHeaderComponent {
  title = input<string>('');
  role = input<DashboardRole>('DOCTOR');

  openSearch = output<void>();
}
