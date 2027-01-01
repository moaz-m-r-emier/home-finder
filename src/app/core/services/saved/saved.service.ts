import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Saved, SavedResponse } from '../../../features/saved/saved';

@Injectable({
  providedIn: 'root',
})
export class SavedService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.base_url}/api/Favorites`;

  // Get All Saved Properties
  getSaved(): Observable<Saved[]> {
    return this.http.get<Saved[]>(this.baseUrl);
  }

  // Add Property To Saved
  addToSaved(propertyId: number): Observable<SavedResponse> {
    return this.http.post<SavedResponse>(`${this.baseUrl}/${propertyId}`, null);
  }

  // Remove Property From Saved
  removeFromSaved(propertyId: number): Observable<SavedResponse> {
    return this.http.delete<SavedResponse>(`${this.baseUrl}/${propertyId}`);
  }
}
