
import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { Booking } from '../../core/models/myBooking/my-bookings.interface';
import { BookingService } from '../../core/services/Booking/Booking.service';

type BookingFilter = 'All' | 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './my-bookings.component.html',
  styleUrl: './my-bookings.component.css',
})
export class MyBookingsComponent implements OnInit {

  private bookingsService = inject(BookingService);

  // State
  bookings = signal<Booking[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');

  activeFilter = signal<BookingFilter>('All');

  // Filtered Bookings
  filteredBookings = computed(() => {
    const currentFilter = this.activeFilter();
    const allBookings = this.bookings();

    if (currentFilter === 'All') {
      return allBookings;
    }

    return allBookings.filter(
      booking => booking.status === currentFilter
    );
  });

  ngOnInit(): void {
    this.getMyBookings();
  }

  // Get Buyer's Bookings
  getMyBookings(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.bookingsService.getMyBookings().subscribe({
      next: (response: Booking[]) => {
        this.bookings.set(response);
        this.isLoading.set(false);
      },

      error: (error) => {
        console.error('Error fetching bookings:', error);

        this.errorMessage.set(
          'Failed to load your bookings. Please try again.'
        );

        this.isLoading.set(false);
      },
    });
  }

  // Change Filter
  setFilter(filter: BookingFilter): void {
    this.activeFilter.set(filter);
  }
}
