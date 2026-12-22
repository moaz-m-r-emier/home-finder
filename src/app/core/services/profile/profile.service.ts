import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

export interface Profile {
  fullName: string;
  email: string;
  phoneNumber: string;
}

export interface UpdateProfileRequest {
  fullName: string;
  email: string;
  phoneNumber: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.base_url}/api/Profile/me`;

  getMyProfile(): Observable<Profile> {
    return this.http.get<Profile>(this.apiUrl);
  }

  updateMyProfile(data: UpdateProfileRequest): Observable<Profile> {
    return this.http.put<Profile>(this.apiUrl, data);
  }
}
