import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';

import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastrService = inject(ToastrService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      // Session expired: clear the token and go to login.
      // The server is the source of truth (no client-side exp check, which breaks
      // with clock / timezone differences). Notification polling is ignored.
      const token = isPlatformBrowser(platformId) ? localStorage.getItem('token') : null;

      if (err.status === 401 && !req.url.includes('/api/Auth/') && token &&
        !req.url.includes('/api/Notifications')) {
        if (isPlatformBrowser(platformId)) {
          const hadToken = !!token;
          localStorage.removeItem('token');
          localStorage.removeItem('user');

          if (hadToken) {
            toastrService.warning('Your session has expired. Please log in again.', 'Home Finder');
          }
          router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
        }
        return throwError(() => err);
      }

      let errorMessage = 'Something went wrong. Please try again.';

      const errorBody = err.error;

      // Handle Validation Errors
      if (errorBody?.errors) {
        const validationErrors = Object.values(errorBody.errors).flat();

        errorMessage = validationErrors.join('\n');
      }

      // Handle Message Property
      else if (errorBody?.message) {
        errorMessage = errorBody.message;
      }

      // Handle ASP.NET ProblemDetails
      else if (errorBody?.title) {
        errorMessage = errorBody.title;
      }

      // Handle String Error
      else if (typeof errorBody === 'string') {
        errorMessage = errorBody;
      }

      // Handle HTTP Status
      else if (err.status === 0) {
        errorMessage = 'Unable to connect to the server.';
      }

      // Show Error Notification
      toastrService.error(errorMessage, 'Home Finder', {
        closeButton: true,
        progressBar: true,
        timeOut: 5000,
      });

      return throwError(() => err);
    }),
  );
};
