import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { io } from 'socket.io-client';
import { skip } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppNotificationDto, GetNotificationsResponse } from '../interfaces/notification.interface';
import ServiceAuth from '../../auth/service/auth.service';

const URL = environment.url_project;

@Injectable({ providedIn: 'root' })
export class AppNotificationsService {
  private http = inject(HttpClient);
  private authService = inject(ServiceAuth);

  private socket = io(`${environment.webSocketUrl}/notifications`, {
    withCredentials: true,
    transports: ['websocket'],
    // Callback en vez de un valor estático: se reevalúa en cada (re)conexión, así levanta el
    // token vigente incluso después de que el interceptor lo haya rotado.
    auth: (cb) => cb({ token: this.authService.getTokenJwt() ?? undefined }),
  });

  notifications = signal<AppNotificationDto[]>([]);
  unreadCount = signal<number>(0);

  constructor() {
    // skip(1): el primer valor es el token ya usado para conectar; sólo nos interesan las rotaciones.
    this.authService.tokenChanged$.pipe(skip(1)).subscribe(() => {
      this.socket.disconnect();
      this.socket.connect();
    });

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
