import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { getRoleFromToken } from '../role.util';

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

  return getRoleFromToken(token) === 'buyer' ? true : router.createUrlTree(['/not-found']);
};
