import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { PropertyDetailsService } from '../../core/services/property-details/property-details.service';
import { SavedService } from '../../core/services/saved/saved.service';

import { Property } from './property-details';
import { BookingService } from '../../core/services/Booking/Booking.service';

@Component({
  selector: 'app-property-details',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './property-details.component.html',
})
export class PropertyDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  private readonly propertyDetailsService = inject(PropertyDetailsService);
  private readonly savedService = inject(SavedService);
  private readonly bookingService = inject(BookingService);

  property = signal<Property | null>(null);

  isLoading = signal(true);
  errorMessage = signal('');

  // Favorite states
  savedIds = signal<number[]>([]);
  favoriteLoading = signal(false);
  favoriteError = signal('');

  // Booking states
  isBookingModalOpen = signal(false);
  bookingDate = signal('');
  bookingNotes = signal('');
  bookingLoading = signal(false);
  bookingError = signal('');
  bookingSuccess = signal(false);

  // Minimum booking date: current local date and time
  minBookingDate = this.getLocalDateTime();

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

  // Open booking modal
  openBookingModal(): void {
    this.bookingError.set('');
    this.bookingSuccess.set(false);
    this.bookingDate.set('');
    this.bookingNotes.set('');
    this.minBookingDate = this.getLocalDateTime();

    this.isBookingModalOpen.set(true);
  }

  // Close booking modal
  closeBookingModal(): void {
    if (this.bookingLoading()) return;

    this.isBookingModalOpen.set(false);
  }

  // Create booking
  submitBooking(): void {
    const currentProperty = this.property();
    const selectedDate = this.bookingDate();

    if (!currentProperty || !selectedDate || this.bookingLoading()) {
      return;
    }

    const selectedDateTime = new Date(selectedDate);

    if (Number.isNaN(selectedDateTime.getTime())) {
      this.bookingError.set('Please select a valid date and time.');
      return;
    }

    if (selectedDateTime.getTime() <= Date.now()) {
      this.bookingError.set('Please select a future date and time.');
      return;
    }

    this.bookingError.set('');
    this.bookingLoading.set(true);

    const bookingData = {
      propertyId: currentProperty.id,
      bookingDate: selectedDateTime.toISOString(),
      notes: this.bookingNotes().trim(),
    };

    this.bookingService
      .createBooking(bookingData)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.bookingLoading.set(false)),
      )
      .subscribe({
        next: () => {
          this.bookingSuccess.set(true);
        },
        error: (error) => {
          console.error('Create Booking API Error:', error);

          this.bookingError.set(
            error.error?.message ||
              error.error?.title ||
              'Unable to create booking. Please try again.',
          );
        },
      });
  }

  // Get local date and time for datetime-local input
  private getLocalDateTime(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;

    return new Date(now.getTime() - offset).toISOString().slice(0, 16);
  }

  retry(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isInteger(id) && id > 0) {
      this.getPropertyDetails(id);
    }
  }
}
