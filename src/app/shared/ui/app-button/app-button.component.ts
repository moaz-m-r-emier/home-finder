import { Component, Input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-app-button',
  styleUrl: './app-button.component.css',
  templateUrl: './app-button.component.html',
})
export class AppButtonComponent {

  @Input() variant: 'primary' | 'outline' = 'primary';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() disabled = false;
  @Input() fullWidth = true;
}
