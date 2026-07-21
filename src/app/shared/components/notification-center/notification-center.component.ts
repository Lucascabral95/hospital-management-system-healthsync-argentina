import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { NotificationService } from '../../services/notification.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'notification-center',
  imports: [],
  templateUrl: './notification-center.component.html',
})
export class NotificationCenterComponent {
  notificationService = inject(NotificationService);
  notifications = this.notificationService.notifications;

  dismiss(id: number) {
    this.notificationService.dismiss(id);
  }
}
