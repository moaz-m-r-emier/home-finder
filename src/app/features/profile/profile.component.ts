import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';

import { ProfileService, UpdateProfileRequest } from '../../core/services/profile/profile.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);

  // Loading states
  isLoading = signal(true);
  isSaving = signal(false);

  // Messages
  errorMessage = signal('');
  successMessage = signal('');

  // Profile image preview
  profileImage = signal('/assets/images/property-person.jpg');

  // Local UI preferences (not saved to API)
  emailNotifications = signal(true);
  aiSmartAlerts = signal(true);

  // Bio (not supported by current Profile API)
  bio = signal('');

  // Profile form
  profileForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: [''],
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
          const fullName = (profile.fullName || '').trim();
          const nameParts = fullName.split(/\s+/).filter(Boolean);

          const firstName = nameParts.shift() || '';
          const lastName = nameParts.join(' ');

          this.profileForm.patchValue({
            firstName,
            lastName,
            email: profile.email || '',
            phoneNumber: profile.phoneNumber || '',
          });
        },

        error: (error) => {
          console.error('Get Profile Error:', error);

          if (error.status === 401) {
            this.errorMessage.set('Your session has expired. Please login again.');
          } else {
            this.errorMessage.set(
              error.error?.message || 'Unable to load your profile. Please try again.',
            );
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
      this.toastr.warning('Please check your information and try again.', 'Home Finder');
      return;
    }

    const formValue = this.profileForm.getRawValue();

    const updatedData: UpdateProfileRequest = {
      fullName: `${formValue.firstName} ${formValue.lastName}`.trim(),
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
          this.successMessage.set('Profile updated successfully!');

          this.toastr.success('Your profile has been updated successfully.', 'Home Finder');

          // Refresh profile data from API
          this.getMyProfile();
        },

        error: (error) => {
          console.error('Update Profile Error:', error);

          const message =
            error.error?.message ||
            error.error?.title ||
            'Unable to update your profile. Please try again.';

          this.errorMessage.set(message);

          this.toastr.error(message, 'Home Finder');
        },
      });
  }

  // LOGOUT
  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
    }

    this.toastr.success('Logged out successfully.', 'Home Finder');

    this.router.navigate(['/login']);
  }

  // TOGGLE EMAIL NOTIFICATIONS
  toggleEmailNotifications(): void {
    this.emailNotifications.update((value) => !value);
  }

  // TOGGLE AI ALERTS
  toggleAiSmartAlerts(): void {
    this.aiSmartAlerts.update((value) => !value);
  }

  // PROFILE IMAGE PREVIEW
  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.toastr.error('Please select a valid image.', 'Home Finder');
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.toastr.warning('Image size must not exceed 5 MB.', 'Home Finder');
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.profileImage.set(reader.result);
      }
    };

    reader.readAsDataURL(file);
  }
}
