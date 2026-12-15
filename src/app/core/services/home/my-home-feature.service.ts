import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Property, PropertySearchParams } from '../../../features/home/property';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MyHomeFeatureService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://homefinder-api.runasp.net/api/Properties/search';

  searchProperties(filters: PropertySearchParams = {}): Observable<Property[]> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<Property[]>(this.apiUrl, { params });
  }
}
