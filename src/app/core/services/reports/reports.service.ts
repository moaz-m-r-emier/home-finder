import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

export interface DashboardReport {
  totalUsers: number;
  totalProperties: number;
  totalBookings: number;
  pendingBookings: number;
  approvedBookings: number;
  rejectedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
}

export interface UsersReport {
  totalUsers: number;
  buyers: number;
  owners: number;
  admins: number;
  activeUsers: number;
  inactiveUsers: number;
}

export interface BookingsByMonth {
  year: number;
  month: number;
  count: number;
}

export interface BookingsReport {
  totalBookings: number;
  pendingBookings: number;
  approvedBookings: number;
  rejectedBookings: number;
  cancelledBookings: number;
  bookingsByMonth: BookingsByMonth[];
}

@Injectable({
  providedIn: 'root',
})
export class ReportsService {
  private readonly http = inject(HttpClient);

  // GET /api/Reports/dashboard
  getDashboard(): Observable<DashboardReport> {
    return this.http.get<DashboardReport>(`${environment.base_url}/api/Reports/dashboard`);
  }

  // GET /api/Reports/users
  getUsers(): Observable<UsersReport> {
    return this.http.get<UsersReport>(`${environment.base_url}/api/Reports/users`);
  }

  // GET /api/Reports/bookings
  getBookings(): Observable<BookingsReport> {
    return this.http.get<BookingsReport>(`${environment.base_url}/api/Reports/bookings`);
  }
}
