import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Property } from '../../../features/property-details/property-details';

@Injectable({
  providedIn: 'root',
})
export class PropertyDetailsService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.base_url}/api/Properties`;

  getPropertyById(id: number): Observable<Property> {
    return this.http.get<Property>(`${this.apiUrl}/${id}`);
  }
}
