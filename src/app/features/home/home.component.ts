import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { FeaturedPropertiesComponent } from './featured-properties/featured-properties.component';
import { STARTER_QUESTIONS } from '../ai-assistant/ai-assistant.data';
import { PropertySearchParams } from './property';
import { MyHomeFeatureService } from '../../core/services/home/my-home-feature.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, FeaturedPropertiesComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly router = inject(Router);

  // Search Fields
  keyword = '';
  city = '';
  propertyType = '';

  minPrice: number | null = null;
  maxPrice: number | null = null;

  // AI Assistant teaser
  aiSuggestions = STARTER_QUESTIONS;
  aiQuery = '';

  askAi(question?: string): void {
    const q = (question ?? this.aiQuery).trim();
    this.router.navigate(['/ai-assistant'], { queryParams: q ? { q } : {} });
  }

  // Search Properties
  searchProperties(): void {
    const filters: PropertySearchParams = {
      keyword: this.keyword.trim(),
      city: this.city.trim(),
      propertyType: this.propertyType,
      minPrice: this.minPrice ?? undefined,
      maxPrice: this.maxPrice ?? undefined,
    };

    // Navigate to Search Page with filters
    this.router.navigate(['/search'], {
      queryParams: filters,
    });
  }

  // Clear Filters
  clearFilters(): void {
    this.keyword = '';
    this.city = '';
    this.propertyType = '';

    this.minPrice = null;
    this.maxPrice = null;
  }
}
