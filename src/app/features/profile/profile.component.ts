import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, DestroyRef, inject, PLATFORM_ID, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { ProfileService, UpdateProfileRequest } from '../../core/services/profile/profile.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  isLoading = signal(true);
  isSaving = signal(false);

  errorMessage = signal('');
  successMessage = signal('');

  profileForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: ['', [Validators.pattern(/^\+?[0-9][0-9\s\-()]{6,19}$/)]],
  });

  constructor() {
    this.getMyProfile();
  }

  // GET PROFILE
  getMyProfile(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.profileService
      .getMyProfile()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (profile) => {
          this.profileForm.patchValue({
            fullName: profile.fullName || '',
            email: profile.email || '',
            phoneNumber: profile.phoneNumber || '',
          });
        },

        error: (error) => {
          console.error('Get Profile Error:', error);

          if (error.status === 401) {
            this.errorMessage.set('Your session has expired. Please login again.');
          } else {
            this.errorMessage.set('Unable to load your profile. Please try again.');
          }
        },
      });
  }

  // UPDATE PROFILE
  saveChanges(): void {
    if (this.isSaving() || this.isLoading()) {
      return;
    }

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.errorMessage.set('Please check your information and try again.');
      this.successMessage.set('');
      return;
    }

    const formValue = this.profileForm.getRawValue();

    const updatedData: UpdateProfileRequest = {
      fullName: formValue.fullName.trim(),
      email: formValue.email.trim(),
      phoneNumber: formValue.phoneNumber.trim(),
    };

    this.isSaving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.profileService
      .updateMyProfile(updatedData)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSaving.set(false)),
      )
      .subscribe({
        next: () => {
          this.successMessage.set('Profile updated successfully.');
        },

        error: (error) => {
          console.error('Update Profile Error:', error);

          const phoneError = error.error?.errors?.PhoneNumber?.[0];

          const message =
            phoneError ||
            error.error?.message ||
            error.error?.title ||
            'Unable to update your profile. Please try again.';

          this.errorMessage.set(message);
        },
      });
  }

  // LOGOUT
  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
    }

    this.router.navigate(['/login']);
  }
}
