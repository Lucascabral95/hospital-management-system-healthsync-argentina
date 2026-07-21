import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AppNotificationsService } from '../../service/notifications.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'notification-bell',
  imports: [DatePipe],
  templateUrl: './notification-bell.component.html',
})
export class NotificationBellComponent {
  notificationsService = inject(AppNotificationsService);

  notifications = this.notificationsService.notifications;
  unreadCount = this.notificationsService.unreadCount;

  isOpen = signal<boolean>(false);

  toggle() {
    this.isOpen.update(v => !v);
  }

  close() {
    this.isOpen.set(false);
  }

  onMarkRead(id: number) {
    this.notificationsService.markRead(id);
  }

  onMarkAllRead() {
    this.notificationsService.markAllRead();
  }
}
