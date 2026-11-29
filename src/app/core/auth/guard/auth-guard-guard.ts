
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {

  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // Check if running in browser
  if (!isPlatformBrowser(platformId)) {
    return router.createUrlTree(['/login']);
  }

  // Check user token
  const token = localStorage.getItem('freshToken');

  if (token) {
    return true;
  }

  // Redirect guest to login with return URL
  return router.createUrlTree(['/login'], {
    queryParams: {
      returnUrl: state.url
    }
  });

};
