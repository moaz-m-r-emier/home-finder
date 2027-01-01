import { Component, Input, signal, forwardRef } from '@angular/core';

import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-app-input',
  standalone: true,
  templateUrl: './app-input.component.html',
  styleUrl: './app-input.component.css',

  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppInputComponent),
      multi: true,
    },
  ],

  host: {
    class: 'block px-0 w-full min-w-0 border-0 outline-none',
  },
})
export class AppInputComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = '';
  @Input() type: 'text' | 'email' | 'password' | 'tel' = 'text';
  @Input() icon = '';
  @Input() showPasswordToggle = false;
  @Input() name = '';

  isPasswordVisible = signal(false);

  value = '';
  disabled = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    this.value = value ?? '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  updateValue(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.value = input.value;
    this.onChange(this.value);
  }

  markAsTouched(): void {
    this.onTouched();
  }

  togglePassword(): void {
    this.isPasswordVisible.update((value) => !value);
  }

  get inputType(): string {
    if (this.type === 'password' && this.isPasswordVisible()) {
      return 'text';
    }

    return this.type;
  }
}
