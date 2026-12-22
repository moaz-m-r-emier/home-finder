import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { SavedService } from '../../core/services/saved/saved.service';
import { Saved } from './saved';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-saved',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './saved.component.html',
  styleUrl: './saved.component.css',
})
export class SavedComponent implements OnInit {
  private readonly savedService = inject(SavedService);

  // Saved Properties
  savedProperties = signal<Saved[]>([]);

  // Loading & Messages
  isLoading = signal<boolean>(false);
  isDeleting = signal<number | null>(null);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  // Filters
  searchTerm = signal<string>('');
  selectedType = signal<string>('');
  sortBy = signal<string>('recent');

  // Filtered Properties
  filteredSavedProperties = computed(() => {
    let result = [...this.savedProperties()];

    const search = this.searchTerm().trim().toLowerCase();
    const type = this.selectedType();
    const sort = this.sortBy();

    // Search by title or city
    if (search) {
      result = result.filter((item) => {
        const title = item.property.title?.toLowerCase() ?? '';
        const city = item.property.city?.toLowerCase() ?? '';

        return title.includes(search) || city.includes(search);
      });
    }

    // Filter by property type
    if (type) {
      result = result.filter(
        (item) => item.property.propertyType?.toLowerCase() === type.toLowerCase(),
      );
    }

    // Sort properties
    if (sort === 'price-asc') {
      result.sort((a, b) => a.property.price - b.property.price);
    } else if (sort === 'price-desc') {
      result.sort((a, b) => b.property.price - a.property.price);
    } else {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  });

  ngOnInit(): void {
    this.getSaved();
  }

  // Get Saved Properties
  getSaved(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.savedService.getSaved().subscribe({
      next: (response) => {
        this.savedProperties.set(response);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Get Saved Error:', error);

        this.errorMessage.set(error.error?.message || 'Failed to load saved properties.');

        this.isLoading.set(false);
      },
    });
  }

  // Remove Property from Saved
  removeSaved(propertyId: number): void {
    this.isDeleting.set(propertyId);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.savedService.removeFromSaved(propertyId).subscribe({
      next: (response) => {
        this.savedProperties.update((properties) =>
          properties.filter((item) => item.property.id !== propertyId),
        );

        this.successMessage.set(response.message || 'Property removed successfully.');

        this.isDeleting.set(null);
      },
      error: (error) => {
        console.error('Remove Saved Error:', error);

        this.errorMessage.set(error.error?.message || 'Failed to remove property.');

        this.isDeleting.set(null);
      },
    });
  }
}
