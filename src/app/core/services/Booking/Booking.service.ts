import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Booking } from '../../models/myBooking/my-bookings.interface';

export interface CreateBooking {
  propertyId: number;
  bookingDate: string;
  notes: string;
}

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.base_url}/api/Bookings`;

  createBooking(data: CreateBooking): Observable<unknown> {
    return this.http.post<unknown>(this.baseUrl, data);
  }

  getMyBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/my`);
  }
}
