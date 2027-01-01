import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import {
  OWNER_BOOKING_REQUESTS,
} from './owner-booking-requests.mock-data';
import {
  OwnerBookingRequest,
  OwnerBookingStatus,
} from './owner-booking-request.model';

type BookingFilter = 'All' | OwnerBookingStatus;

@Component({
  selector: 'app-owner-booking-requests',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './owner-booking-requests.component.html',
  styleUrl: './owner-booking-requests.component.css',
})
export class OwnerBookingRequestsComponent {
  readonly requests = signal<OwnerBookingRequest[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly activeFilter = signal<BookingFilter>('All');
  readonly pendingAction = signal<number | null>(null);
  readonly confirmation = signal<{ id: number; status: 'Confirmed' | 'Rejected' } | null>(null);

  readonly filters: BookingFilter[] = ['All', 'Pending', 'Confirmed', 'Rejected'];
  readonly pendingCount = computed(
    () => this.requests().filter((request) => request.status === 'Pending').length,
  );
  readonly filteredRequests = computed(() => {
    const filter = this.activeFilter();
    return filter === 'All'
      ? this.requests()
      : this.requests().filter((request) => request.status === filter);
  });

  constructor() {
    // Mimics a brief loading state while the view-only fixture is initialized.
    // Replace with an API-backed data source when the Owner endpoint is available.
    setTimeout(() => {
      this.requests.set(OWNER_BOOKING_REQUESTS.map((request) => ({ ...request })));
      this.isLoading.set(false);
    }, 450);
  }

  setFilter(filter: BookingFilter): void {
    this.activeFilter.set(filter);
  }

  askForDecision(request: OwnerBookingRequest, status: 'Confirmed' | 'Rejected'): void {
    this.confirmation.set({ id: request.id, status });
  }

  closeConfirmation(): void {
    if (this.pendingAction() === null) this.confirmation.set(null);
  }

  confirmDecision(): void {
    const decision = this.confirmation();
    if (!decision || this.pendingAction() !== null) return;

    this.pendingAction.set(decision.id);
    setTimeout(() => {
      this.requests.update((requests) =>
        requests.map((request) =>
          request.id === decision.id ? { ...request, status: decision.status } : request,
        ),
      );
      this.pendingAction.set(null);
      this.confirmation.set(null);
    }, 500);
  }

  retry(): void {
    this.errorMessage.set('');
    this.isLoading.set(true);
    setTimeout(() => {
      this.requests.set(OWNER_BOOKING_REQUESTS.map((request) => ({ ...request })));
      this.isLoading.set(false);
    }, 450);
  }
}
