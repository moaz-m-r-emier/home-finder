import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Property } from '../property';
import { MyHomeFeatureService } from '../../../core/services/home/my-home-feature.service';

@Component({
  selector: 'app-featured-properties',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './featured-properties.component.html',
  styleUrl: './featured-properties.component.css',
})
export class FeaturedPropertiesComponent implements OnInit {
  private readonly myHomeFeatureService = inject(MyHomeFeatureService);

  // Properties
  properties = signal<Property[]>([]);

  // Loading & Error
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.getFeaturedProperties();
  }

  getFeaturedProperties(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.myHomeFeatureService.searchProperties({}).subscribe({
      next: (response) => {
        const featuredProperties = [...response]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 4);
        this.properties.set(featuredProperties);
        this.isLoading.set(false);
      },

      error: (error) => {
        console.error('Failed to load featured properties:', error);

        this.errorMessage.set('Failed to load featured properties. Please try again.');

        this.isLoading.set(false);
      },
    });
  }
}
