import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const buyerGuard: CanActivateFn = () => {
  const router = inject(Router);
  const platform = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platform)) {
    return true;
  }

  const token = localStorage.getItem('token');

  if (!token) {
    return router.createUrlTree(['/login']);
  }

  try {
    const payload = JSON.parse(
      atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
    );

    const role =
      payload.role ||
      payload.roles ||
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

    const isBuyer =
      typeof role === 'string'
        ? role.toLowerCase() === 'buyer'
        : Array.isArray(role) &&
          role.some((r: string) => r.toLowerCase() === 'buyer');

    return isBuyer ? true : router.createUrlTree(['/not-found']);
  } catch {
    return router.createUrlTree(['/not-found']);
  }
};