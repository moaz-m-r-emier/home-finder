import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { getCurrentRole } from '../role.util';

// Only admins can enter (admin dashboard area)
export const adminGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  return getCurrentRole() === 'admin' ? true : inject(Router).createUrlTree(['/not-found']);
};

// Pages that belong to normal users (favorites, messages, bookings...): admins go to the dashboard
export const userOnlyGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  return getCurrentRole() === 'admin' ? inject(Router).createUrlTree(['/admin/dashboard']) : true;
};

// Buyers can't manage listings: send them back to their profile
export const notBuyerGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  return getCurrentRole() === 'buyer' ? inject(Router).createUrlTree(['/settings/profile']) : true;
};
