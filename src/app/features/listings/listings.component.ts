import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { ListingsService } from '../../core/services/listings/listings.service';
import { CreateProperty, Listings } from './listings';

@Component({
  selector: 'app-listings',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './listings.component.html',
  styleUrl: './listings.component.css',
})
export class ListingsComponent implements OnInit, OnDestroy {
  private readonly listingsService = inject(ListingsService);

  // Data
  listings = signal<Listings[]>([]);

  property = {
    title: '',
    propertyType: '',
    listingType: '',
    price: null as number | null,
    bedrooms: 0,
    bathrooms: 0,
    area: 0,
    description: '',
    address: '',
    city: '',
  };

  selectedImages = signal<File[]>([]);

  // Image Preview URLs
  private readonly imagePreviews = new Map<File, string>();

  // States
  isLoading = signal(false);
  isDeleting = signal<number | null>(null);
  errorMessage = signal('');
  successMessage = signal('');

  ngOnInit(): void {
    this.getListings();
  }

  // Cleanup Image Preview URLs
  ngOnDestroy(): void {
    this.imagePreviews.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    this.imagePreviews.clear();
  }

  // Get All Listings
  getListings(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.listingsService.getListings().subscribe({
      next: (response) => {
        this.listings.set(response);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error fetching listings:', error);

        this.errorMessage.set(
          error.error?.message || 'Something went wrong while loading listings.',
        );

        this.isLoading.set(false);
      },
    });
  }

  // Select Images
  onImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files) return;

    const files = Array.from(input.files);

    const validFiles = files.filter(
      (file) =>
        ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) &&
        file.size <= 10 * 1024 * 1024,
    );

    if (validFiles.length !== files.length) {
      this.errorMessage.set('Only JPG, PNG and WEBP images up to 10MB are allowed.');
    } else {
      this.errorMessage.set('');
    }

    validFiles.forEach((file) => {
      this.imagePreviews.set(file, URL.createObjectURL(file));
    });

    this.selectedImages.update((current) => [...current, ...validFiles]);

    input.value = '';
  }

  // Get Image Preview
  getImagePreview(file: File): string {
    return this.imagePreviews.get(file) ?? '';
  }

  // Remove Image
  removeImage(index: number): void {
    const image = this.selectedImages()[index];

    if (image) {
      const previewUrl = this.imagePreviews.get(image);

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        this.imagePreviews.delete(image);
      }
    }

    this.selectedImages.update((images) => images.filter((_, i) => i !== index));
  }

  // Create Listing
  publishProperty(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (
      !this.property.title.trim() ||
      !this.property.propertyType ||
      !this.property.listingType ||
      !this.property.price ||
      this.property.price <= 0 ||
      !this.property.city.trim() ||
      !this.property.address.trim()
    ) {
      this.errorMessage.set('Please complete all required fields.');
      return;
    }

    const data: CreateProperty = {
      title: this.property.title.trim(),
      propertyType: this.property.propertyType,
      listingType: this.property.listingType,
      price: this.property.price,
      city: this.property.city.trim(),
      address: this.property.address.trim(),
      bedrooms: this.property.bedrooms,
      bathrooms: this.property.bathrooms,
      area: this.property.area,
      description: this.property.description.trim(),
    };

    this.isLoading.set(true);

    this.listingsService.createListing(data).subscribe({
      next: (response) => {
        const images = this.selectedImages();

        if (images.length === 0) {
          this.isLoading.set(false);
          this.successMessage.set('Property published successfully!');
          this.resetForm();
          return;
        }

        this.uploadImages(response.id, images);
      },
      error: (error) => {
        console.error('Create property error:', error);

        this.errorMessage.set(
          error.error?.message || 'Something went wrong while publishing the property.',
        );

        this.isLoading.set(false);
      },
    });
  }

  // Upload Images Sequentially
  private uploadImages(propertyId: number, images: File[]): void {
    let index = 0;
    let failedUploads = 0;

    const uploadNext = (): void => {
      if (index >= images.length) {
        this.isLoading.set(false);

        if (failedUploads === 0) {
          this.successMessage.set('Property and images published successfully!');
          this.resetForm();
        } else {
          this.errorMessage.set(
            `Property created, but ${failedUploads} image(s) failed to upload.`,
          );
        }

        return;
      }

      const file = images[index++];

      this.listingsService.uploadPropertyImage(propertyId, file).subscribe({
        next: () => {
          console.log(`Image uploaded successfully: ${file.name}`);
          uploadNext();
        },
        error: (error) => {
          console.error(`Failed to upload image: ${file.name}`, error);
          failedUploads++;
          uploadNext();
        },
      });
    };

    uploadNext();
  }

  // Reset Form
  private resetForm(): void {
    this.property = {
      title: '',
      propertyType: '',
      listingType: '',
      price: null,
      bedrooms: 0,
      bathrooms: 0,
      area: 0,
      description: '',
      address: '',
      city: '',
    };

    this.imagePreviews.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    this.imagePreviews.clear();
    this.selectedImages.set([]);
  }

  // Delete Listing
  deleteListing(id: number): void {
    this.isDeleting.set(id);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.listingsService.deleteListing(id).subscribe({
      next: () => {
        this.listings.update((items) => items.filter((item) => item.id !== id));

        this.successMessage.set('Property deleted successfully.');
        this.isDeleting.set(null);
      },
      error: (error) => {
        console.error('Error deleting listing:', error);

        this.errorMessage.set(
          error.error?.message || 'Failed to delete property. Please try again.',
        );

        this.isDeleting.set(null);
      },
    });
  }
}
