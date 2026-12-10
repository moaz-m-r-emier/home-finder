import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreatePropertyRequest, CreatePropertyResponse, UploadPropertyImageResponse } from '../../core/model/property.interface';

@Injectable({
  providedIn: 'root',
})
export class PropertyService {
  private http = inject(HttpClient);

  createProperty(data: CreatePropertyRequest): Observable<CreatePropertyResponse> {
    return this.http.post<CreatePropertyResponse>(`${environment.base_url}/api/Properties`, data);
  }
  
  uploadPropertyImage(propertyId: number, file: File): Observable<UploadPropertyImageResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<UploadPropertyImageResponse>(
      `${environment.base_url}/api/PropertyImages/${propertyId}`,
      formData,
    );
  }
}
