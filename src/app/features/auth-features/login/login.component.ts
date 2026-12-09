import { Component } from '@angular/core';

import { AppInputComponent } from '../../../shared/ui/app-input/app-input.component';
import { AppButtonComponent } from '../../../shared/ui/app-button/app-button.component';
import { AuthImagePanelComponent } from '../../../core/auth/shared/components/auth-image-panel/auth-image-panel.component';
import { RouterLink } from '@angular/router';

@Component({
  imports: [AuthImagePanelComponent, AppInputComponent, AppButtonComponent,RouterLink],
  selector: 'app-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
})
export class LoginComponent {}
