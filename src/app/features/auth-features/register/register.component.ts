import { Component } from '@angular/core';
import { AppInputComponent } from '../../../shared/ui/app-input/app-input.component';
import { AppButtonComponent } from '../../../shared/ui/app-button/app-button.component';
import { RouterLink } from '@angular/router';

@Component({
  imports: [AppInputComponent, AppButtonComponent,RouterLink],
  selector: 'app-register',
  styleUrl: './register.component.css',
  templateUrl: './register.component.html',
})
export class RegisterComponent {}
