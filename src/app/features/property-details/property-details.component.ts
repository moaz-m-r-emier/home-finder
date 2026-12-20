import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { PropertyDetailsService } from '../../core/services/property-details/property-details.service';
import { Property } from './property-details';
@Component({
  selector: 'app-property-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './property-details.component.html',
})
export class PropertyDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyDetailsService = inject(PropertyDetailsService);

  property = signal<Property | null>(null);

  isLoading = signal(true);
  errorMessage = signal('');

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
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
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

  getPropertyDetails(id: number): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.propertyDetailsService
      .getPropertyById(id)
      .pipe(
        takeUntilDestroyed(),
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
