import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { getRoleFromToken } from '../role.util';

export const ownerGuard: CanActivateFn = () => {
  const router = inject(Router);
  const platform = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platform)) return true;

  const role = getRoleFromToken(localStorage.getItem('token'));
  return role === 'owner' ? true : router.createUrlTree(['/not-found']);
};
