
import { Routes } from '@angular/router';
import { guestGuard } from './core/auth/guard/guest-guard';
import { authGuard } from './core/auth/guard/auth-guard-guard';


export const routes: Routes = [



  {
    path: '',
    title: 'Home',
    loadComponent: () =>
      import('./features/home/home.component')
        .then(m => m.HomeComponent)
  },



  {
    path: 'login',
    title: 'Login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth-features/login/login.component')
        .then(m => m.LoginComponent)
  },

  {
    path: 'register',
    title: 'Register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth-features/register/register.component')
        .then(m => m.RegisterComponent)
  },

  {
    path: 'forgot-password',
    title: 'Forgot Password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth-features/forgot-password/forgot-password.component')
        .then(m => m.ForgotPasswordComponent)
  },



  {
    path: 'search',
    title: 'Search Properties',
    loadComponent: () =>
      import('./features/search/search.component')
        .then(m => m.SearchComponent)
  },



  {
    path: 'property/:id',
    title: 'Property Details',
    loadComponent: () =>
      import('./features/property-details/property-details.component')
        .then(m => m.PropertyDetailsComponent)
  },



  {
    path: 'favorites',
    title: 'My Favorites',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/favorites/favorites.component')
        .then(m => m.FavoritesComponent)
  },



  {
    path: 'messages',
    title: 'Messages',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/messages/messages.component')
        .then(m => m.MessagesComponent)
  },

  

  {
    path: 'profile',
    title: 'My Profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/profile/profile.component')
        .then(m => m.ProfileComponent)
  },

 

  {
    path: 'settings',
    title: 'Settings',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/settings/settings.component')
        .then(m => m.SettingsComponent)
  },


  {
    path: 'create-property',
    title: 'Create Property',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/create-property/create-property.component')
        .then(m => m.CreatePropertyComponent)
  },



  {
    path: 'ai-assistant',
    title: 'AI Property Assistant',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/ai-assistant/ai-assistant.component')
        .then(m => m.AiAssistantComponent)
  },



  {
    path: 'not-found',
    title: 'Page Not Found',
    loadComponent: () =>
      import('./features/not-found/not-found.component')
        .then(m => m.NotFoundComponent)
  },


  {
    path: '**',
    redirectTo: 'not-found'
  }

];
