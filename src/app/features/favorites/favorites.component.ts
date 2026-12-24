import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';

import { SavedService } from '../../core/services/saved/saved.service';
import { Saved } from '../saved/saved';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css',
})
export class FavoritesComponent implements OnInit {
  private readonly savedService = inject(SavedService);

  favorites = signal<Saved[]>([]);
  isLoading = signal<boolean>(false);
  isDeleting = signal<number | null>(null);

  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  ngOnInit(): void {
    this.getFavorites();
  }

  // Get Favorites
  getFavorites(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.savedService.getSaved().subscribe({
      next: (response) => {
        this.favorites.set(response);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Get Favorites Error:', error);

        this.errorMessage.set(error.error?.message || 'Failed to load favorite properties.');

        this.isLoading.set(false);
      },
    });
  }

  // Remove Favorite
  removeFavorite(propertyId: number): void {
    this.isDeleting.set(propertyId);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.savedService.removeFromSaved(propertyId).subscribe({
      next: (response) => {
        this.favorites.update((items) => items.filter((item) => item.property.id !== propertyId));

        this.successMessage.set(response.message || 'Property removed successfully.');

        this.isDeleting.set(null);
      },
      error: (error) => {
        console.error('Remove Favorite Error:', error);

        this.errorMessage.set(error.error?.message || 'Failed to remove favorite property.');

        this.isDeleting.set(null);
      },
    });
  }
}
