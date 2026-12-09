
import { Routes } from '@angular/router';

import { guestGuard } from './core/auth/guard/guest-guard';
import { authGuard } from './core/auth/guard/auth-guard-guard';

import { AuthLayoutComponent } from './layouts/layouts-components/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layouts/layouts-components/main-layout/main-layout.component';

export const routes: Routes = [

  // ==========================================
  // AUTH ROUTES
  // ==========================================

  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      {
        path: 'login',
        title: 'Login',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth-features/login/login.component')
            .then(m => m.LoginComponent),
      },
      {
        path: 'register',
        title: 'Register',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth-features/register/register.component')
            .then(m => m.RegisterComponent),
      },
      {
        path: 'forgot-password',
        title: 'Forgot Password',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth-features/forgot-password/forgot-password.component')
            .then(m => m.ForgotPasswordComponent),
      },
    ],
  },

  // ==========================================
  // ADMIN ROUTES
  // ==========================================

  {
    path: 'admin',
    // canActivate: [adminGuard],

    loadComponent: () =>
      import('./features/admin-layout/admin-layout.component')
        .then(m => m.AdminLayoutComponent),

    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        title: 'Admin Dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component')
            .then(m => m.DashboardComponent),
      },
      {
        path: 'listings',
        title: 'Manage Listings',
        loadComponent: () =>
          import('./features/listings/listings.component')
            .then(m => m.ListingsComponent),
      },
      {
        path: 'users',
        title: 'Manage Users',
        loadComponent: () =>
          import('./features/users/users.component')
            .then(m => m.UsersComponent),
      },
      {
        path: 'system-health',
        title: 'System Health',
        loadComponent: () =>
          import('./features/system-health/system-health.component')
            .then(m => m.SystemHealthComponent),
      },
      {
        path: 'ai-insights',
        title: 'AI Insights',
        loadComponent: () =>
          import('./features/ai-assistant/ai-assistant.component')
            .then(m => m.AiAssistantComponent),
      },
      {
        path: '**',
        redirectTo: 'dashboard',
      },
    ],
  },

  // ==========================================
  // MAIN ROUTES
  // ==========================================

  {
    path: '',
    component: MainLayoutComponent,
    children: [

      // Home
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'home',
      },
      {
        path: 'home',
        title: 'Home',
        loadComponent: () =>
          import('./features/home/home.component')
            .then(m => m.HomeComponent),
      },

      // Search
      {
        path: 'search',
        title: 'Search Properties',
        loadComponent: () =>
          import('./features/search/search.component')
            .then(m => m.SearchComponent),
      },

      // Property Details
      {
        path: 'property/:id',
        title: 'Property Details',
        loadComponent: () =>
          import('./features/property-details/property-details.component')
            .then(m => m.PropertyDetailsComponent),
      },

      // Favorites
      {
        path: 'favorites',
        title: 'My Favorites',
        loadComponent: () =>
          import('./features/favorites/favorites.component')
            .then(m => m.FavoritesComponent),
      },

      // Messages
      {
        path: 'messages',
        title: 'Messages',
        loadComponent: () =>
          import('./features/messages/messages.component')
            .then(m => m.MessagesComponent),
      },

      // Settings
      {
        path: 'settings',
        title: 'Settings',
        loadComponent: () =>
          import('./features/settings/settings.component')
            .then(m => m.SettingsComponent),

        children: [
          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'profile',
          },
          {
            path: 'profile',
            title: 'My Profile',
            loadComponent: () =>
              import('./features/profile/profile.component')
                .then(m => m.ProfileComponent),
          },
          {
            path: 'listings',
            title: 'My Listings',
            loadComponent: () =>
              import('./features/listings/listings.component')
                .then(m => m.ListingsComponent),
          },
          {
            path: 'saved',
            title: 'Saved Properties',
            loadComponent: () =>
              import('./features/saved/saved.component')
                .then(m => m.SavedComponent),
          },
          {
            path: 'payments',
            title: 'Payments',
            loadComponent: () =>
              import('./features/payment/payment.component')
                .then(m => m.PaymentComponent),
          },
        ],
      },

      // Create Property
      {
        path: 'create-property',
        title: 'Create Property',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/create-property/create-property.component')
            .then(m => m.CreatePropertyComponent),
      },

      // AI Assistant
      {
        path: 'ai-assistant',
        title: 'AI Property Assistant',
        loadComponent: () =>
          import('./features/ai-assistant/ai-assistant.component')
            .then(m => m.AiAssistantComponent),
      },

      // Not Found
      {
        path: 'not-found',
        title: 'Page Not Found',
        loadComponent: () =>
          import('./features/not-found/not-found.component')
            .then(m => m.NotFoundComponent),
      },

    ],
  },

  // ==========================================
  // GLOBAL WILDCARD
  // ==========================================

  {
    path: '**',
    redirectTo: 'not-found',
  },

];
