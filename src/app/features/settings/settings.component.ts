import { Component } from '@angular/core';
import { getCurrentRole } from '../../core/auth/role.util';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css',
})
export class SettingsComponent {
  // Buyers don't have listings
  readonly isBuyer = getCurrentRole() === 'buyer';
}