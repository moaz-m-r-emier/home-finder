import { Component, inject, PLATFORM_ID } from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Router, RouterLink } from '@angular/router';

import { ToastrService } from 'ngx-toastr';

import { finalize } from 'rxjs';

import { AuthService } from '../../../core/auth/services/auth.service';

import { LoginRequest } from '../../../core/auth/models/login.interface';

import { AppInputComponent } from '../../../shared/ui/app-input/app-input.component';

import { AppButtonComponent } from '../../../shared/ui/app-button/app-button.component';

import { AuthImagePanelComponent } from '../../../core/auth/shared/components/auth-image-panel/auth-image-panel.component';

@Component({
  selector: 'app-login',
  standalone: true,

  imports: [
    AuthImagePanelComponent,
    AppInputComponent,
    AppButtonComponent,
    RouterLink,
    ReactiveFormsModule,
  ],

  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  // Inject Services

  private fb = inject(FormBuilder);

  private authService = inject(AuthService);

  private toastrService = inject(ToastrService);

  private router = inject(Router);

  private platformId = inject(PLATFORM_ID);

  // Loading State

  isLoading = false;

  // Login Form

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],

    password: ['', [Validators.required, Validators.minLength(8)]],

    rememberMe: [false],
  });

  // Login Function

  onLogin(): void {
    // Validate Form

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();

      this.toastrService.error('Please enter a valid email and password', 'Home Finder');

      return;
    }

    // Prevent Multiple Requests

    if (this.isLoading) return;

    this.isLoading = true;

    // Get Form Data

    const { email, password, rememberMe } = this.loginForm.getRawValue();

    // Prepare Request

    const loginData: LoginRequest = {
      email,
      password,
    };

    // Call API

    this.authService
      .login(loginData)

      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )

      .subscribe({
        next: (response) => {
          console.log('Login Response:', response);

          // Check Browser Platform

          if (isPlatformBrowser(this.platformId)) {
            // Select Storage

            const storage = rememberMe ? localStorage : sessionStorage;

            // Clear Previous Authentication

            localStorage.removeItem('token');
            localStorage.removeItem('user');

            sessionStorage.removeItem('token');
            sessionStorage.removeItem('user');

            // Store Token

            storage.setItem('token', response.token);

            // Store User Data

            const user = {
              id: response.id,
              fullName: response.fullName,
              email: response.email,
              role: response.role,
              expiration: response.expiration,
            };

            storage.setItem('user', JSON.stringify(user));
          }

          // Success Message

          this.toastrService.success(response.message, 'Home Finder');

          // Navigate

          this.router.navigate(['/home']);
        },

        error: (err) => {
          console.error('Login Error:', err);

          const errorMessage =
            err.error?.message || err.error?.title || 'Invalid email or password';

          this.toastrService.error(errorMessage, 'Home Finder');
        },
      });
  }

  // Form Getters

  get email() {
    return this.loginForm.controls.email;
  }

  get password() {
    return this.loginForm.controls.password;
  }

  get rememberMe() {
    return this.loginForm.controls.rememberMe;
  }
}
