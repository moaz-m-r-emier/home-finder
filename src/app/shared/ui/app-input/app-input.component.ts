import { Component, Input, signal } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-app-input',
  styleUrl: './app-input.component.css',
  templateUrl: './app-input.component.html',
  host: {
    class: 'block px-0 w-full min-w-0 border-0 outline-none'
  }
})
export class AppInputComponent {

  @Input() label = '';
  @Input() placeholder = '';
  @Input() type: 'text' | 'email' | 'password' = 'text';
  @Input() icon = '';
  @Input() showPasswordToggle = false;
  @Input() name = '';

  isPasswordVisible = signal(false);

  togglePassword(): void {
    this.isPasswordVisible.update(value => !value);
  }

  get inputType(): string {
    if (this.type === 'password' && this.isPasswordVisible()) {
      return 'text';
    }

    return this.type;
  }
}