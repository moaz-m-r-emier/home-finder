
import { Component, inject, signal, WritableSignal } from '@angular/core';
import {
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AppInputComponent } from '../../../shared/ui/app-input/app-input.component';
import { AuthService } from '../../../core/auth/services/auth.service';


@Component({
  selector: 'app-forgot-password',
  imports: [AppInputComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css',
})
export class ForgotPasswordComponent {
 private readonly authService = inject(AuthService);
private readonly router = inject(Router);

resetToken: WritableSignal<string> = signal<string>('');
  step: WritableSignal<number> = signal<number>(1);

  emailControl: WritableSignal<FormControl<string>> = signal(
    new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  );

  resetCodeControl: WritableSignal<FormControl<string>> = signal(
    new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  );

  newPasswordControl: WritableSignal<FormControl<string>> = signal(
    new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        ),
      ],
    }),
  );

  confirmPasswordControl: WritableSignal<FormControl<string>> = signal(
    new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  );




submitEmail(e: SubmitEvent): void {
  e.preventDefault();

  if (this.emailControl().invalid) {
    this.emailControl().markAsTouched();
    return;
  }

  const data = {
    email: this.emailControl().value.trim(),
  };

  this.authService.forgotPassword(data).subscribe({
    next: (res) => {
      this.resetToken.set(res.token);

      // console.log(res.message);

      // Move directly to New Password step.
      // No separate verification API is currently available.
      this.step.set(2);
    },
    error: (err) => {
      console.error('Forgot password error:', err);
    },
  });
}




/*
  ===================== VERIFICATION CODE CONTROL (DISABLED) =====================

  This FormControl is currently not used because there is no separate
  Verify Code API in the backend Swagger.

  The Forgot Password API returns the reset token directly in its response,
  so the token is stored in the resetToken signal instead.

  This control can be restored if the backend introduces a dedicated
  verification code API in the future.

  resetCodeControl: WritableSignal<FormControl<string>> = signal(
    new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  );
*/



  // submitResetCode(e: SubmitEvent): void {
  //   e.preventDefault();

  //   if (this.resetCodeControl().invalid) {
  //     this.resetCodeControl().markAsTouched();
  //     return;
  //   }

  //   const token = this.resetCodeControl().value.trim();

  //   // No separate verify-token API exists.
  //   // Token will be validated by reset-password API.

  //   this.step.set(3);
  // }


submitNewPassword(e: SubmitEvent): void {
  e.preventDefault();

  const passwordControl = this.newPasswordControl();
  const confirmControl = this.confirmPasswordControl();

  if (passwordControl.invalid || confirmControl.invalid) {
    passwordControl.markAsTouched();
    confirmControl.markAsTouched();
    return;
  }

  if (passwordControl.value !== confirmControl.value) {
    confirmControl.setErrors({ passwordMismatch: true });
    confirmControl.markAsTouched();
    return;
  }

  confirmControl.setErrors(null);

  const data = {
    email: this.emailControl().value.trim(),
    token: this.resetToken(),
    newPassword: passwordControl.value,
    confirmPassword: confirmControl.value,
  };

  this.authService.resetPassword(data).subscribe({
    next: (res) => {
      // console.log(res.message);

      this.router.navigate(['/login']);
    },
    error: (err) => {
      console.error('Reset password error:', err);
    },
  });
}

}
