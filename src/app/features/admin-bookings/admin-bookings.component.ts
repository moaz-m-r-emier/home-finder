import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { BookingsReport, ReportsService } from '../../core/services/reports/reports.service';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  templateUrl: './admin-bookings.component.html',
  styleUrl: './admin-bookings.component.css',
})
export class AdminBookingsComponent implements OnInit {
  private readonly reportsService = inject(ReportsService);

  report = signal<BookingsReport | null>(null);
  isLoading = signal(false);
  errorMessage = signal('');

  statuses = computed(() => {
    const r = this.report();
    if (!r) return [];
    const total = r.totalBookings || 1;

    return [
      { label: 'Pending', count: r.pendingBookings, color: '#F59E0B', icon: 'fa-clock', bg: '#FEF3C7' },
      { label: 'Approved', count: r.approvedBookings, color: '#10B981', icon: 'fa-circle-check', bg: '#D1FAE5' },
      { label: 'Rejected', count: r.rejectedBookings, color: '#EF4444', icon: 'fa-circle-xmark', bg: '#FEE2E2' },
      { label: 'Cancelled', count: r.cancelledBookings, color: '#98A2B3', icon: 'fa-ban', bg: '#F2F4F7' },
    ].map((s) => ({ ...s, percent: Math.round((s.count / total) * 100) }));
  });

  months = computed(() => {
    const r = this.report();
    if (!r) return [];

    const sorted = [...r.bookingsByMonth].sort((a, b) => a.year - b.year || a.month - b.month);
    const max = Math.max(1, ...sorted.map((m) => m.count));

    return sorted.map((m) => ({
      label: `${MONTHS[m.month - 1] ?? m.month} ${m.year}`,
      count: m.count,
      height: Math.max(6, Math.round((m.count / max) * 100)),
    }));
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.reportsService.getBookings().subscribe({
      next: (report) => {
        this.report.set(report);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load bookings data.');
        this.isLoading.set(false);
      },
    });
  }
}
