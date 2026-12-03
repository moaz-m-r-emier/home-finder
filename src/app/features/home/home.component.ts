import { Component } from '@angular/core';
import { FeaturedPropertiesComponent } from './featured-properties/featured-properties.component';

@Component({
  imports: [FeaturedPropertiesComponent],
  selector: 'app-home',
  styleUrl: './home.component.css',
  templateUrl: './home.component.html',
})
export class HomeComponent {}
