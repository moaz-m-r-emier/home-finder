import { Routes } from '@angular/router';

// Guards
import { guestGuard } from './core/auth/guard/guest-guard';
import { authGuard } from './core/auth/guard/auth-guard-guard';

// Layouts
import { AuthLayoutComponent } from './layouts/layouts-components/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layouts/layouts-components/main-layout/main-layout.component';
import { buyerGuard } from './core/auth/guard/buyer-guard';
import { adminGuard, notBuyerGuard, userOnlyGuard } from './core/auth/guard/role-guards';
import { ownerGuard } from './core/auth/guard/owner-guard';

export const routes: Routes = [
  // ==========================================
  // DEFAULT ROUTE
  // ==========================================

  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },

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
          import('./features/auth-features/login/login.component').then((m) => m.LoginComponent),
      },

      {
        path: 'register',
        title: 'Register',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth-features/register/register.component').then(
            (m) => m.RegisterComponent,
          ),
      },

      {
        path: 'forgot-password',
        title: 'Forgot Password',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth-features/forgot-password/forgot-password.component').then(
            (m) => m.ForgotPasswordComponent,
          ),
      },
    ],
  },

  // ==========================================
  // ADMIN ROUTES
  // ==========================================

  {
    path: 'admin',

    canActivate: [authGuard, adminGuard],
    canActivateChild: [authGuard],

    loadComponent: () =>
      import('./features/admin-layout/admin-layout.component').then((m) => m.AdminLayoutComponent),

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
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },

      {
        path: 'listings',
        title: 'Manage Listings',
        loadComponent: () =>
          import('./features/admin-properties/admin-properties.component').then(
            (m) => m.AdminPropertiesComponent,
          ),
      },

      {
        path: 'users',
        title: 'Manage Users',
        loadComponent: () =>
          import('./features/users/users.component').then((m) => m.UsersComponent),
      },

      {
        path: 'bookings',
        title: 'Manage Bookings',
        loadComponent: () =>
          import('./features/admin-bookings/admin-bookings.component').then(
            (m) => m.AdminBookingsComponent,
          ),
      },

      {
        path: 'system-health',
        title: 'System Health',
        loadComponent: () =>
          import('./features/system-health/system-health.component').then(
            (m) => m.SystemHealthComponent,
          ),
      },

      {
        path: 'ai-insights',
        title: 'AI Insights',
        loadComponent: () =>
          import('./features/ai-assistant/ai-assistant.component').then(
            (m) => m.AiAssistantComponent,
          ),
      },

      {
        path: '**',
        redirectTo: 'dashboard',
      },
    ],
  },

  // ==========================================
  // MAIN LAYOUT
  // ==========================================

  {
    path: '',
    component: MainLayoutComponent,

    children: [
      // --------------------------------------
      // PUBLIC ROUTES
      // --------------------------------------

      {
        path: 'home',
        title: 'Home',
        loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
      },

      {
        path: 'search',
        title: 'Search Properties',
        loadComponent: () =>
          import('./features/search/search.component').then((m) => m.SearchComponent),
      },
      {
        path: 'properties/:id',
        loadComponent: () =>
          import('./features/property-details/property-details.component').then(
            (m) => m.PropertyDetailsComponent,
          ),
      },

      {
        path: 'ai-assistant',
        title: 'AI Property Assistant',
        loadComponent: () =>
          import('./features/ai-assistant/ai-assistant.component').then(
            (m) => m.AiAssistantComponent,
          ),
      },

      // --------------------------------------
      // PROTECTED USER ROUTES
      // --------------------------------------

      {
        path: '',

        canActivateChild: [authGuard],

        children: [
          {
            path: 'my-bookings',
            title: 'My Bookings',
            canActivate: [userOnlyGuard, buyerGuard],
            loadComponent: () =>
              import('./features/my-bookings/my-bookings.component').then(
                (m) => m.MyBookingsComponent,
              ),
          },
          {
            path: 'booking-requests',
            title: 'Booking Requests',
            canActivate: [ownerGuard],
            loadComponent: () =>
              import('./features/owner-booking-requests/owner-booking-requests.component').then(
                (m) => m.OwnerBookingRequestsComponent,
              ),
          },
          {
            path: 'favorites',
            title: 'My Favorites',
            canActivate: [userOnlyGuard],
            loadComponent: () =>
              import('./features/favorites/favorites.component').then((m) => m.FavoritesComponent),
          },

          {
            path: 'messages',
            title: 'Messages',
            canActivate: [userOnlyGuard],
            loadComponent: () =>
              import('./features/messages/messages.component').then((m) => m.MessagesComponent),
          },

          {
            path: 'notifications',
            title: 'Notifications',
            loadComponent: () =>
              import('./features/notifications/notifications.component').then(
                (m) => m.NotificationsComponent,
              ),
          },

          {
            path: 'create-property',
            title: 'Create Property',
            canActivate: [userOnlyGuard],
            loadComponent: () =>
              import('./features/create-property/create-property.component').then(
                (m) => m.CreatePropertyComponent,
              ),
          },

          // ----------------------------------
          // SETTINGS
          // ----------------------------------

          {
            path: 'settings',
            title: 'Settings',

            loadComponent: () =>
              import('./features/settings/settings.component').then((m) => m.SettingsComponent),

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
                  import('./features/profile/profile.component').then((m) => m.ProfileComponent),
              },

              {
                path: 'listings',
                title: 'My Listings',
                canActivate: [userOnlyGuard, notBuyerGuard],
                loadComponent: () =>
                  import('./features/listings/listings.component').then((m) => m.ListingsComponent),
              },

              {
                path: 'saved',
                title: 'Saved Properties',
                canActivate: [userOnlyGuard],
                loadComponent: () =>
                  import('./features/saved/saved.component').then((m) => m.SavedComponent),
              },

              {
                path: 'payments',
                title: 'Payments',
                canActivate: [userOnlyGuard],
                loadComponent: () =>
                  import('./features/payment/payment.component').then((m) => m.PaymentComponent),
              },
            ],
          },
        ],
      },

      // --------------------------------------
      // NOT FOUND
      // --------------------------------------

      {
        path: 'not-found',
        title: 'Page Not Found',
        loadComponent: () =>
          import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },

  // ==========================================
  // GLOBAL WILDCARD
  // ==========================================

  {
    path: '**',
    redirectTo: '/not-found',
  },
];
