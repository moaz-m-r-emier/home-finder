import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Property, PropertySearchParams } from '../../../features/home/property';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MyHomeFeatureService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.base_url}/api/Properties/search`;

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
