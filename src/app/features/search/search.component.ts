import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { EMPTY, catchError, distinctUntilChanged, finalize, map, switchMap, tap } from 'rxjs';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { SearchService } from '../../core/services/search/search.service';

import { Property, PropertySearchParams } from '../../core/models/search/search.interface';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css',
})
export class SearchComponent implements OnInit {
  // Dependencies
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly searchService = inject(SearchService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  // Properties
  properties: Property[] = [];

  // Loading State
  isLoading = signal(false);

  // Error State
  errorMessage = '';

  // Search Form
  searchForm = this.fb.group({
    keyword: [''],
    city: [''],
    propertyType: [''],
    listingType: [''],

    minPrice: [null as number | null],
    maxPrice: [null as number | null],

    bedrooms: [null as number | null],
    bathrooms: [null as number | null],

    minArea: [null as number | null],
    maxArea: [null as number | null],

    sortBy: [''],
  });

  // Initialize
  ngOnInit(): void {
    this.route.queryParams
      .pipe(
        // Read URL Parameters
        map((params) => ({
          keyword: params['keyword'] ?? '',
          city: params['city'] ?? '',
          propertyType: params['propertyType'] ?? '',
          listingType: params['listingType'] ?? '',

          minPrice: this.toNumber(params['minPrice']),
          maxPrice: this.toNumber(params['maxPrice']),

          bedrooms: this.toNumber(params['bedrooms']),
          bathrooms: this.toNumber(params['bathrooms']),

          minArea: this.toNumber(params['minArea']),
          maxArea: this.toNumber(params['maxArea']),

          sortBy: params['sortBy'] ?? '',
        })),

        // Prevent Duplicate Searches
        distinctUntilChanged(
          (previous, current) => JSON.stringify(previous) === JSON.stringify(current),
        ),

        // Update Form
        tap((filters) => {
          this.searchForm.patchValue(filters, {
            emitEvent: false,
          });

          this.errorMessage = '';
        }),

        // Execute Search
        switchMap((filters) => {
          this.isLoading.set(true);

          this.errorMessage = '';

          const searchFilters: PropertySearchParams = {
            keyword: filters.keyword.trim() || undefined,
            city: filters.city || undefined,
            propertyType: filters.propertyType || undefined,
            listingType: filters.listingType || undefined,

            minPrice: filters.minPrice ?? undefined,
            maxPrice: filters.maxPrice ?? undefined,

            bedrooms: filters.bedrooms ?? undefined,
            bathrooms: filters.bathrooms ?? undefined,

            minArea: filters.minArea ?? undefined,
            maxArea: filters.maxArea ?? undefined,

            sortBy: filters.sortBy || undefined,
          };

          return this.searchService.searchProperties(searchFilters).pipe(
            // Success
            tap((response) => {
              this.properties = response;

              console.log('API Response:', response);
            }),

            // Error
            catchError((error) => {
              console.error('Search API Error:', error);

              this.properties = [];

              this.errorMessage =
                'Something went wrong while loading properties. Please try again.';

              return EMPTY;
            }),

            // Finish Loading
            finalize(() => {
              console.log('REQUEST FINISHED');

              this.isLoading.set(false);
            }),
          );
        }),

        // Cleanup Subscription
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  // Convert URL Value to Number
  private toNumber(value: string | null): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const numberValue = Number(value);

    return Number.isFinite(numberValue) ? numberValue : null;
  }

  // Search Button
  onSearch(): void {
    if (this.searchForm.invalid) {
      return;
    }

    const formValue = this.searchForm.getRawValue();

    const queryParams = {
      keyword: formValue.keyword?.trim() || null,
      city: formValue.city || null,
      propertyType: formValue.propertyType || null,
      listingType: formValue.listingType || null,

      minPrice: formValue.minPrice,
      maxPrice: formValue.maxPrice,

      bedrooms: formValue.bedrooms,
      bathrooms: formValue.bathrooms,

      minArea: formValue.minArea,
      maxArea: formValue.maxArea,

      sortBy: formValue.sortBy || null,
    };

    // Update URL
    // Query Params Subscription Will Execute API
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
    });
  }

  // Reset Filters
  resetFilters(): void {
    this.searchForm.reset({
      keyword: '',
      city: '',
      propertyType: '',
      listingType: '',

      minPrice: null,
      maxPrice: null,

      bedrooms: null,
      bathrooms: null,

      minArea: null,
      maxArea: null,

      sortBy: '',
    });

    // Clear URL Parameters
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
    });
  }
}
