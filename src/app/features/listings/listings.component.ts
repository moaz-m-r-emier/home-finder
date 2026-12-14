import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, forkJoin, switchMap, tap, throwError } from 'rxjs';
import { PropertyService } from '../services/property-service.service';
import { CreatePropertyRequest } from '../../core/model/property.interface';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-listings',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './listings.component.html',
  styleUrl: './listings.component.css',
})
export class ListingsComponent {
  private fb = inject(FormBuilder);
  private propertyService = inject(PropertyService);
  private toastrService = inject(ToastrService);

  selectedImages: File[] = [];
  isLoading = false;

  propertyForm = this.fb.group({
    title: ['', Validators.required],
    propertyType: ['', Validators.required],
    listingType: ['sale', Validators.required],
    price: [null as number | null, [Validators.required, Validators.min(1)]],
    city: ['', Validators.required],
    address: ['', Validators.required],
    bedrooms: [0, [Validators.required, Validators.min(0)]],
    bathrooms: [0, [Validators.required, Validators.min(0)]],
    area: [0, [Validators.required, Validators.min(0)]],
    description: [''],
  });

  onImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files) return;

    const files = Array.from(input.files);

    const validFiles = files.filter(
      (file) =>
        ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) &&
        file.size <= 10 * 1024 * 1024,
    );

    this.selectedImages = [...this.selectedImages, ...validFiles];

    input.value = '';
  }

  removeImage(index: number): void {
    this.selectedImages.splice(index, 1);
  }

  submitProperty(): void {
    if (this.propertyForm.invalid) {
      this.propertyForm.markAllAsTouched();
      return;
    }

    if (this.isLoading) return;

    const propertyData = this.propertyForm.getRawValue() as CreatePropertyRequest;

    this.isLoading = true;

    this.propertyService
      .createProperty(propertyData)
      .pipe(
        tap(() => {
          this.toastrService.success('Property created successfully', 'Home Finder');
        }),

        // Create Error Message
        catchError((err) => {
          const errorMessage =
            err.error?.message || err.error?.title || 'Failed to create property';

          this.toastrService.error(errorMessage, 'Home Finder');

          return throwError(() => err);
        }),

        switchMap((response) => {
          if (!this.selectedImages.length) {
            return [response];
          }

          const uploads = this.selectedImages.map((file) =>
            this.propertyService.uploadPropertyImage(response.id, file),
          );

          return forkJoin(uploads);
        }),
      )
      .subscribe({
        next: () => {
          this.propertyForm.reset({
            bedrooms: 0,
            bathrooms: 0,
            area: 0,
            listingType: 'sale',
          });

          this.selectedImages = [];
          this.isLoading = false;
        },

        error: (err) => {
          console.error('Error publishing property:', err);
          this.isLoading = false;
        },
      });
  }

  getImagePreview(file: File): string {
    return URL.createObjectURL(file);
  }
}
