import {
  ApplicationConfig,
  importProvidersFrom,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';

import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';

import { provideClientHydration } from '@angular/platform-browser';
import { provideToastr } from 'ngx-toastr';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { NgxSpinnerModule } from 'ngx-spinner';

import { routes } from './app.routes';

import { headersInterceptor } from './core/interceptors/headers/headers-interceptor';
import { errorInterceptor } from './core/interceptors/errors/error-interceptor';
import { loadingInterceptor } from './core/interceptors/loading/loading-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    provideRouter(
      routes,
      withViewTransitions({ skipInitialTransition: true }),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),

    provideClientHydration(),

    provideHttpClient(withInterceptors([headersInterceptor, errorInterceptor, loadingInterceptor])),

    provideToastr(),
    importProvidersFrom(NgxSpinnerModule),
  ],
};
