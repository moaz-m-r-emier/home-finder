import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { CreateProperty, Listings } from '../../../features/listings/listings';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ListingsService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.base_url}/api/Properties`;

  private readonly imagesUrl = `${environment.base_url}/api/PropertyImages`;

  // Get All Listings
  getListings(): Observable<Listings[]> {
    return this.http.get<Listings[]>(this.baseUrl);
  }

  // Get Listing By ID
  getListingById(id: number): Observable<Listings> {
    return this.http.get<Listings>(`${this.baseUrl}/${id}`);
  }

  // Create Listing
  createListing(data: CreateProperty): Observable<Listings> {
    return this.http.post<Listings>(this.baseUrl, data);
  }

  // Update Listing
  updateListing(id: number, data: CreateProperty): Observable<Listings> {
    return this.http.put<Listings>(`${this.baseUrl}/${id}`, data);
  }

  // Delete Listing
  deleteListing(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // Upload Property Image
  uploadPropertyImage(propertyId: number, file: File): Observable<unknown> {
    const formData = new FormData();

    formData.append('file', file);

    return this.http.post(`${this.imagesUrl}/${propertyId}`, formData);
  }
}
