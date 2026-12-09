import { Component } from '@angular/core';
import { NavbarComponent } from '../../navbar/navbar.component';

import { FooterComponent } from '../../footer/footer.component';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [NavbarComponent, RouterOutlet, FooterComponent],
  selector: 'app-main-layout',
  styleUrl: './main-layout.component.css',
  templateUrl: './main-layout.component.html',
})
export class MainLayoutComponent {}
