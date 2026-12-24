import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { AppNotification } from '../../../features/notifications/notifications';

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.base_url}/api/Notifications`;

  // Shared unread badge count (used by the navbar bell)
  unreadCount = signal<number>(0);

  // GET /api/Notifications
  getNotifications(): Observable<AppNotification[]> {
    return this.http
      .get<AppNotification[] | { items?: AppNotification[]; data?: AppNotification[] }>(
        this.baseUrl,
      )
      .pipe(
        map((res) => {
          const list = Array.isArray(res) ? res : (res?.items ?? res?.data ?? []);
          return list.map((n) => ({ ...n, isRead: n.isRead ?? false }));
        }),
      );
  }

  // GET /api/Notifications/unread-count
  getUnreadCount(): Observable<number> {
    return this.http.get<number | { count?: number; unreadCount?: number }>(
      `${this.baseUrl}/unread-count`,
    ).pipe(
      map((res) => (typeof res === 'number' ? res : (res?.unreadCount ?? res?.count ?? 0))),
      tap((count) => this.unreadCount.set(count)),
    );
  }

  // PUT /api/Notifications/{id}/read
  markAsRead(id: number): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/${id}/read`, null);
  }

  // PUT /api/Notifications/read-all
  markAllAsRead(): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/read-all`, null);
  }
}
