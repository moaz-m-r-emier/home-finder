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
  unreadCount = this.notificationsService.unreadCount;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId) && localStorage.getItem('token')) {
      this.isLoggedIn.set(true);
      this.notificationsService.getUnreadCount().subscribe({ error: () => {} });
    }
  }

  toggleMenu(): void {
    this.isMenuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }
}
