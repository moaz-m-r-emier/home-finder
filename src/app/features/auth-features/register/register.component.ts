import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
  FormGroup,
} from '@angular/forms';

import { AppInputComponent } from '../../../shared/ui/app-input/app-input.component';
import { AppButtonComponent } from '../../../shared/ui/app-button/app-button.component';
import { Router, RouterLink } from '@angular/router';

import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/auth/services/auth.service';
import { finalize } from 'rxjs';
import { RegisterRequest } from '../../../core/auth/models/register.interface';

// Password Match Validator
const passwordMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordMismatch: true };
};

@Component({
  selector: 'app-register',
  standalone: true,

  imports: [AppInputComponent, AppButtonComponent, RouterLink, ReactiveFormsModule],

  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private toastrService = inject(ToastrService);
  private router = inject(Router);


  isLoading= false;
  // Register Form
 registerForm = this.fb.nonNullable.group(
  {
    fullName: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100),
        Validators.pattern(/^[a-zA-Z]+(?:\s+[a-zA-Z]+)+$/)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(254)
      ]
    ],

    phoneNumber: [
      '',
      [
        Validators.required,
        Validators.pattern(/^01[0125][0-9]{8}$/)
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(64),
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
        )
      ]
    ],

    confirmPassword: [
      '',
      [
        Validators.required
      ]
    ],

    role: ['Buyer' as 'Buyer' | 'Owner', [Validators.required]]
  },
  {
    validators: passwordMatchValidator
  }
);

// Submit Register
onRegister(): void {
  // 1. Validate Form
  if (this.registerForm.invalid) {
    this.registerForm.markAllAsTouched();

    if (this.registerForm.hasError('passwordMismatch')) {
      this.toastrService.error(
        'Passwords do not match',
        'Home Finder',
      );
    } else {
      this.toastrService.error(
        'Please check all fields and try again',
        'Home Finder',
      );
    }

    return;
  }

  // 2. Prevent Multiple Requests
  if (this.isLoading) return;

  this.isLoading = true;

  // 3. Prepare Register Data
const {
  fullName,
  email,
  phoneNumber,
  password,
  confirmPassword,
  role
} = this.registerForm.getRawValue();

const registerData: RegisterRequest = {
  fullName,
  email,
  phoneNumber,
  password,
  confirmPassword,
  role
};

  // 4. Send API Request
  this.authService
    .register(registerData)
    .pipe(
      finalize(() => {
        this.isLoading = false;
      }),
    )
    .subscribe({
  next: (response) => {
    console.log('Register Response:', response);

    this.toastrService.success(
      'Account created successfully. Please login.',
      'Home Finder',
    );

    this.registerForm.reset();
    this.router.navigate(['/login']);
  },

 error: (err) => {
  console.error('Full Error:', err);
  console.error('Backend Error Response:', err.error);

  const errorBody = err.error;

  // 1. Handle Validation Errors
  if (errorBody?.errors && typeof errorBody.errors === 'object') {
    Object.entries(errorBody.errors).forEach(([field, messages]) => {
      const fieldMessages = Array.isArray(messages)
        ? messages
        : [messages];

      fieldMessages.forEach((message) => {
        this.toastrService.error(
          String(message),
          field
        );
      });
    });

    return;
  }

  // 2. Handle Other Backend Errors
  const errorMessage =
    errorBody?.detail ||
    errorBody?.message ||
    errorBody?.title ||
    errorBody?.error ||
    'Registration failed. Please try again.';

  this.toastrService.error(
    errorMessage,
    'Home Finder'
  );
},
});
}
  // Account type (checkbox UI, one choice only)
  readonly roles: ('Buyer' | 'Owner')[] = ['Buyer', 'Owner'];

  selectRole(value: 'Buyer' | 'Owner'): void {
    this.registerForm.controls.role.setValue(value);
  }

  get role() {
    return this.registerForm.controls.role;
  }

  // Form Controls Getters

  get fullName() {
    return this.registerForm.controls.fullName;
  }

  get email() {
    return this.registerForm.controls.email;
  }

  get phoneNumber() {
    return this.registerForm.controls.phoneNumber;
  }

  get password() {
    return this.registerForm.controls.password;
  }

  get confirmPassword() {
    return this.registerForm.controls.confirmPassword;
  }
}
