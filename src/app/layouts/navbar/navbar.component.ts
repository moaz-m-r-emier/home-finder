import { isPlatformBrowser } from '@angular/common';
import { Component, HostListener, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { getCurrentRole } from '../../core/auth/role.util';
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
  isAdmin = signal(false);
  isOwner = signal(false);

  unreadCount = this.notificationsService.unreadCount;

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.refreshAuthenticationState();

    if (this.isLoggedIn()) {
      this.notificationsService.getUnreadCount().subscribe({
        error: () => {},
      });
    }
  }

  @HostListener('window:storage')
  @HostListener('window:focus')
  refreshAuthenticationState(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const token = localStorage.getItem('token');
    const role = token ? getCurrentRole() : null;
    this.isLoggedIn.set(!!token);
    this.isBuyer.set(role === 'buyer');
    this.isOwner.set(role === 'owner');
    this.isAdmin.set(role === 'admin');
  }

  toggleMenu(): void {
    this.isMenuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }
}
