import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ListingsService } from '../../core/services/listings/listings.service';
import { CreateProperty, Listings } from '../listings/listings';

@Component({
  selector: 'app-admin-properties',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './admin-properties.component.html',
  styleUrl: './admin-properties.component.css',
})
export class AdminPropertiesComponent implements OnInit {
  private readonly listingsService = inject(ListingsService);

  readonly propertyTypes = ['Apartment', 'Condo', 'House', 'Townhouse', 'Villa', 'Land', 'Commercial'];
  readonly listingTypes = [
    { value: 'Sale', label: 'For Sale' },
    { value: 'Rent', label: 'For Rent' },
  ];

  properties = signal<Listings[]>([]);
  searchTerm = signal('');

  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  // Edit modal
  editing = signal<Listings | null>(null);
  form: CreateProperty = this.emptyForm();
  isSaving = signal(false);
  formError = signal('');

  // Delete modal
  deleting = signal<Listings | null>(null);
  isDeleting = signal(false);

  filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.properties();

    return this.properties().filter((p) =>
      [p.title, p.city, p.propertyType, p.owner?.fullName].some((v) =>
        (v ?? '').toLowerCase().includes(term),
      ),
    );
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.listingsService.getListings().subscribe({
      next: (list) => {
        this.properties.set(list);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load properties.');
        this.isLoading.set(false);
      },
    });
  }

  // ---------- Edit ----------
  openEdit(property: Listings): void {
    this.form = {
      title: property.title,
      propertyType: property.propertyType,
      listingType: property.listingType,
      price: property.price,
      city: property.city,
      address: property.address ?? '',
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      area: property.area,
      description: property.description ?? '',
    };
    this.formError.set('');
    this.editing.set(property);
  }

  closeEdit(): void {
    if (this.isSaving()) return;
    this.editing.set(null);
  }

  saveEdit(): void {
    const property = this.editing();
    if (!property || this.isSaving()) return;

    if (!this.form.title.trim() || !this.form.city.trim() || !this.form.price || this.form.price <= 0) {
      this.formError.set('Title, city and a valid price are required.');
      return;
    }

    this.isSaving.set(true);
    this.formError.set('');

    const data: CreateProperty = {
      ...this.form,
      title: this.form.title.trim(),
      city: this.form.city.trim(),
      address: this.form.address.trim(),
      description: this.form.description.trim(),
    };

    this.listingsService.updateListing(property.id, data).subscribe({
      next: () => {
        // Reflect the change locally (PUT may not return the entity)
        this.properties.update((list) =>
          list.map((p) => (p.id === property.id ? { ...p, ...data } : p)),
        );
        this.isSaving.set(false);
        this.editing.set(null);
        this.flash('Property updated successfully.');
      },
      error: (err) => {
        this.formError.set(err.error?.message || 'Failed to update property.');
        this.isSaving.set(false);
      },
    });
  }

  // ---------- Delete ----------
  openDelete(property: Listings): void {
    this.deleting.set(property);
  }

  closeDelete(): void {
    if (this.isDeleting()) return;
    this.deleting.set(null);
  }

  confirmDelete(): void {
    const property = this.deleting();
    if (!property || this.isDeleting()) return;

    this.isDeleting.set(true);

    this.listingsService.deleteListing(property.id).subscribe({
      next: () => {
        this.properties.update((list) => list.filter((p) => p.id !== property.id));
        this.isDeleting.set(false);
        this.deleting.set(null);
        this.flash('Property deleted successfully.');
      },
      error: (err) => {
        this.isDeleting.set(false);
        this.deleting.set(null);
        this.errorMessage.set(err.error?.message || 'Failed to delete property.');
      },
    });
  }

  private flash(message: string): void {
    this.errorMessage.set('');
    this.successMessage.set(message);
    setTimeout(() => this.successMessage.set(''), 4000);
  }

  private emptyForm(): CreateProperty {
    return {
      title: '',
      propertyType: '',
      listingType: '',
      price: 0,
      city: '',
      address: '',
      bedrooms: 0,
      bathrooms: 0,
      area: 0,
      description: '',
    };
  }
}
