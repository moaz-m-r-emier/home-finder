import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Property } from '../property';
import { MyHomeFeatureService } from '../../../core/services/home/my-home-feature.service';
import { SavedService } from '../../../core/services/saved/saved.service';

@Component({
  selector: 'app-featured-properties',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './featured-properties.component.html',
  styleUrl: './featured-properties.component.css',
})
export class FeaturedPropertiesComponent implements OnInit {
  private readonly myHomeFeatureService = inject(MyHomeFeatureService);
  private readonly savedService = inject(SavedService);

  // Properties
  properties = signal<Property[]>([]);

  // Saved Properties IDs
  savedIds = signal<number[]>([]);

  // Loading & Error
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // Favorite Loading
  favoriteLoadingIds = signal<number[]>([]);

  ngOnInit(): void {
    this.getFeaturedProperties();
    this.getSavedProperties();
  }

  // Get Featured Properties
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

  // Get Saved Properties
  getSavedProperties(): void {
    this.savedService.getSaved().subscribe({
      next: (response) => {
        this.savedIds.set(response.map((item) => item.property.id));
      },

      error: (error) => {
        console.error('Failed to load saved properties:', error);
      },
    });
  }

  // Check If Property Is Saved
  isSaved(propertyId: number): boolean {
    return this.savedIds().includes(propertyId);
  }

  // Toggle Favorite
  toggleFavorite(event: Event, propertyId: number): void {
    event.stopPropagation();
    event.preventDefault();

    if (this.favoriteLoadingIds().includes(propertyId)) return;

    this.favoriteLoadingIds.update((ids) => [...ids, propertyId]);

    const request = this.isSaved(propertyId)
      ? this.savedService.removeFromSaved(propertyId)
      : this.savedService.addToSaved(propertyId);

    request.subscribe({
      next: () => {
        this.savedIds.update((ids) =>
          this.isSaved(propertyId) ? ids.filter((id) => id !== propertyId) : [...ids, propertyId],
        );

        this.favoriteLoadingIds.update((ids) => ids.filter((id) => id !== propertyId));
      },

      error: (error) => {
        console.error('Failed to update favorite:', error);

        this.favoriteLoadingIds.update((ids) => ids.filter((id) => id !== propertyId));
      },
    });
  }
}
