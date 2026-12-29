import { isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { NotificationsService } from '../../core/services/notifications/notifications.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly notificationsService = inject(NotificationsService);

  isMenuOpen = signal(false);
  isLoggedIn = signal(false);
  isBuyer = signal(false);

  unreadCount = this.notificationsService.unreadCount;

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const token = localStorage.getItem('token');

    if (token) {
      this.isLoggedIn.set(true);
      this.checkUserRole(token);

      this.notificationsService.getUnreadCount().subscribe({
        error: () => {},
      });
    }
  }

 private checkUserRole(token: string): void {
  try {
    const payload = token.split('.')[1];

    if (!payload) return;

    const decodedPayload = JSON.parse(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/')),
    );

    const role =
      decodedPayload.role ||
      decodedPayload.roles ||
      decodedPayload[
        'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
      ];

    const normalizedRole = Array.isArray(role)
      ? role.map((r: string) => r.toLowerCase())
      : typeof role === 'string'
        ? [role.toLowerCase()]
        : [];

    this.isBuyer.set(normalizedRole.includes('buyer'));

  } catch {
    this.isBuyer.set(false);
  }
}

  toggleMenu(): void {
    this.isMenuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }
}