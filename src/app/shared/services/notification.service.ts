import { Injectable, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'info';

export interface AppNotification {
  id: number;
  message: string;
  type: NotificationType;
}

const DEFAULT_DURATION_MS = 5000;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 0;

  notifications = signal<AppNotification[]>([]);

  show(message: string, type: NotificationType = 'info', durationMs = DEFAULT_DURATION_MS) {
    const id = this.nextId++;
    this.notifications.update(list => [...list, { id, message, type }]);
    setTimeout(() => this.dismiss(id), durationMs);
    return id;
  }

  success(message: string) {
    return this.show(message, 'success');
  }

  error(message: string) {
    return this.show(message, 'error');
  }

  info(message: string) {
    return this.show(message, 'info');
  }

  dismiss(id: number) {
    this.notifications.update(list => list.filter(n => n.id !== id));
  }
}
