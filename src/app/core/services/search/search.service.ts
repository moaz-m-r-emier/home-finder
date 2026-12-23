import { environment } from './../../../../environments/environment.development';
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Property, PropertySearchParams, PropertySearchResponse } from '../../models/search/search.interface';
import { Observable } from 'rxjs';

@Service()
export class SearchService {
  private httpClient = inject(HttpClient);

  // Search Properties

  searchProperties(filters: PropertySearchParams = {}): Observable<PropertySearchResponse> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.httpClient.get<Property[]>(`${environment.base_url}/api/Properties/search`, {
      params,
    });
  }
}
