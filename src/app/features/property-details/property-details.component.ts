import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { PropertyDetailsService } from '../../core/services/property-details/property-details.service';
import { SavedService } from '../../core/services/saved/saved.service';

import { Property } from './property-details';

@Component({
  selector: 'app-property-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './property-details.component.html',
})
export class PropertyDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  private readonly propertyDetailsService = inject(PropertyDetailsService);
  private readonly savedService = inject(SavedService);

  property = signal<Property | null>(null);

  isLoading = signal(true);
  errorMessage = signal('');

  // Favorite states
  savedIds = signal<number[]>([]);
  favoriteLoading = signal(false);
  favoriteError = signal('');

  isSaved = computed(() => {
    const propertyId = this.property()?.id;

    return propertyId !== undefined && this.savedIds().includes(propertyId);
  });

  formattedPrice = computed(() => {
    const price = this.property()?.price;

    if (price === undefined) return '';

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price);
  });

  constructor() {
    this.getSavedProperties();

    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));

      if (!Number.isInteger(id) || id <= 0) {
        this.property.set(null);
        this.errorMessage.set('Invalid property ID.');
        this.isLoading.set(false);
        return;
      }

      this.getPropertyDetails(id);
    });
  }

  // Get saved properties
  getSavedProperties(): void {
    this.savedService
      .getSaved()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.savedIds.set(response.map((item) => item.property.id));
        },
        error: (error) => {
          console.error('Get Favorites Error:', error);
        },
      });
  }

  // Add or remove favorite
  toggleFavorite(event: Event, propertyId: number): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.favoriteLoading()) return;

    const wasSaved = this.isSaved();

    this.favoriteError.set('');
    this.favoriteLoading.set(true);

    const request = wasSaved
      ? this.savedService.removeFromSaved(propertyId)
      : this.savedService.addToSaved(propertyId);

    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.favoriteLoading.set(false)),
      )
      .subscribe({
        next: () => {
          this.savedIds.update((ids) =>
            wasSaved ? ids.filter((id) => id !== propertyId) : [...ids, propertyId],
          );
        },
        error: (error) => {
          console.error('Favorite API Error:', error);

          this.favoriteError.set('Could not update favorites. Please try again.');
        },
      });
  }

  // Get property details
  getPropertyDetails(id: number): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.propertyDetailsService
      .getPropertyById(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.property.set(response);
        },
        error: (error) => {
          console.error('Property Details API Error:', error);

          this.property.set(null);

          if (error.status === 404) {
            this.errorMessage.set('Property not found.');
          } else {
            this.errorMessage.set('Something went wrong. Please try again.');
          }
        },
      });
  }

  retry(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isInteger(id) && id > 0) {
      this.getPropertyDetails(id);
    }
  }
}
