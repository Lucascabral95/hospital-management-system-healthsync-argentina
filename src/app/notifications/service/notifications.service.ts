import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { io } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { AppNotificationDto, GetNotificationsResponse } from '../interfaces/notification.interface';

const URL = environment.url_project;

@Injectable({ providedIn: 'root' })
export class AppNotificationsService {
  private http = inject(HttpClient);

  private socket = io(`${environment.webSocketUrl}/notifications`, {
    withCredentials: true,
    transports: ['websocket'],
    auth: {
      token: localStorage.getItem(environment.localStorage) ?? undefined,
    },
  });

  notifications = signal<AppNotificationDto[]>([]);
  unreadCount = signal<number>(0);

  constructor() {
    this.socket.on('notification', (notification: AppNotificationDto) => {
      this.notifications.update(list => [notification, ...list]);
      this.unreadCount.update(count => count + 1);
    });

    this.fetchInitial();
  }

  fetchInitial() {
    this.http
      .get<GetNotificationsResponse>(`${URL}/notifications`, { params: { page: 1, limit: 20 } })
      .subscribe({
        next: (res) => {
          this.notifications.set(res.data);
          this.unreadCount.set(res.unreadCount);
        },
      });
  }

  markRead(id: number) {
    this.http.patch(`${URL}/notifications/${id}/read`, {}).subscribe({
      next: () => {
        this.notifications.update(list =>
          list.map(n => (n.id === id ? { ...n, read: true } : n))
        );
        this.unreadCount.update(count => Math.max(0, count - 1));
      },
    });
  }

  markAllRead() {
    this.http.patch(`${URL}/notifications/read-all`, {}).subscribe({
      next: () => {
        this.notifications.update(list => list.map(n => ({ ...n, read: true })));
        this.unreadCount.set(0);
      },
    });
  }
}
