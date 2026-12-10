import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';

import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastrService = inject(ToastrService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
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
