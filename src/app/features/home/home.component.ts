import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { FeaturedPropertiesComponent } from './featured-properties/featured-properties.component';
import { AiAssistantComponent } from '../ai-assistant/ai-assistant.component';
import { Property, PropertySearchParams } from './property';
import { RouterLink } from '@angular/router';
import { MyHomeFeatureService } from '../../core/services/home/my-home-feature.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, FeaturedPropertiesComponent, AiAssistantComponent, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly myHomeFeatureService = inject(MyHomeFeatureService);

  // Search fields
  keyword = '';
  city = '';
  propertyType = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;

  // Properties state
  properties = signal<Property[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');

  constructor() {
    this.searchProperties();
  }

  searchProperties(): void {
    const filters: PropertySearchParams = {
      keyword: this.keyword.trim(),
      city: this.city.trim(),
      propertyType: this.propertyType,
      minPrice: this.minPrice ?? undefined,
      maxPrice: this.maxPrice ?? undefined,
    };

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.myHomeFeatureService.searchProperties(filters).subscribe({
      next: (response) => {
        this.properties.set(response);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Properties API Error:', error);

        this.properties.set([]);
        this.errorMessage.set('Something went wrong while loading properties. Please try again.');

        this.isLoading.set(false);
      },
    });
  }

  clearFilters(): void {
    this.keyword = '';
    this.city = '';
    this.propertyType = '';
    this.minPrice = null;
    this.maxPrice = null;

    this.searchProperties();
  }
}
