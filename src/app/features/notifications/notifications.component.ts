import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { NotificationsService } from '../../core/services/notifications/notifications.service';
import { AppNotification } from './notifications';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css',
})
export class NotificationsComponent implements OnInit {
  private readonly notificationsService = inject(NotificationsService);

  notifications = signal<AppNotification[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  filter = signal<'all' | 'unread'>('all');

  unreadCount = computed(() => this.notifications().filter((n) => !n.isRead).length);

  visibleNotifications = computed(() => {
    const list = [...this.notifications()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return this.filter() === 'unread' ? list.filter((n) => !n.isRead) : list;
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.notificationsService.getNotifications().subscribe({
      next: (list) => {
        this.notifications.set(list);
        this.isLoading.set(false);
        this.notificationsService.unreadCount.set(list.filter((n) => !n.isRead).length);
      },
      error: () => {
        this.errorMessage.set('Failed to load notifications. Please try again.');
        this.isLoading.set(false);
      },
    });
  }

  markAsRead(item: AppNotification): void {
    if (item.isRead) return;

    this.notificationsService.markAsRead(item.id).subscribe({
      next: () => {
        this.notifications.update((list) =>
          list.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
        );
        this.notificationsService.unreadCount.set(this.unreadCount());
      },
    });
  }

  markAllAsRead(): void {
    if (!this.unreadCount()) return;

    this.notificationsService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.update((list) => list.map((n) => ({ ...n, isRead: true })));
        this.notificationsService.unreadCount.set(0);
      },
    });
  }

  timeAgo(date: string): string {
    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (isNaN(diff) || diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return new Date(date).toLocaleDateString();
  }
}
