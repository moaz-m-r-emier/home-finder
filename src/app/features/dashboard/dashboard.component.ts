import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';

import { DashboardReport, ReportsService } from '../../core/services/reports/reports.service';

interface StatCard {
  label: string;
  value: string;
  icon: string;
  iconBg: string;
  iconColor: string;
}

interface BookingStatus {
  label: string;
  count: number;
  color: string;
  percent: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private readonly reportsService = inject(ReportsService);
  private readonly platformId = inject(PLATFORM_ID);

  report = signal<DashboardReport | null>(null);
  isLoading = signal(false);
  errorMessage = signal('');

  stats = computed<StatCard[]>(() => {
    const r = this.report();
    if (!r) return [];

    return [
      { label: 'Total Users', value: r.totalUsers.toLocaleString(), icon: 'fa-users', iconBg: '#EADDFF', iconColor: '#4B1E9E' },
      { label: 'Total Properties', value: r.totalProperties.toLocaleString(), icon: 'fa-building', iconBg: '#DBE1FF', iconColor: '#003D9B' },
      { label: 'Total Bookings', value: r.totalBookings.toLocaleString(), icon: 'fa-calendar-check', iconBg: '#D1FAE5', iconColor: '#047857' },
      {
        label: 'Total Revenue',
        value: r.totalRevenue.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }),
        icon: 'fa-sack-dollar',
        iconBg: '#FEF3C7',
        iconColor: '#B45309',
      },
    ];
  });

  bookingStatuses = computed<BookingStatus[]>(() => {
    const r = this.report();
    if (!r) return [];

    const total = r.totalBookings || 1;
    const items = [
      { label: 'Pending', count: r.pendingBookings, color: '#F59E0B' },
      { label: 'Approved', count: r.approvedBookings, color: '#10B981' },
      { label: 'Rejected', count: r.rejectedBookings, color: '#EF4444' },
      { label: 'Cancelled', count: r.cancelledBookings, color: '#98A2B3' },
    ];

    return items.map((i) => ({ ...i, percent: Math.round((i.count / total) * 100) }));
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.reportsService.getDashboard().subscribe({
      next: (report) => {
        this.report.set(report);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load dashboard data.');
        this.isLoading.set(false);
      },
    });
  }

  exportDashboard(): void {
    const r = this.report();
    if (!r || !isPlatformBrowser(this.platformId)) return;

    const rows = [
      ['Metric', 'Value'],
      ['Total Users', r.totalUsers],
      ['Total Properties', r.totalProperties],
      ['Total Bookings', r.totalBookings],
      ['Pending Bookings', r.pendingBookings],
      ['Approved Bookings', r.approvedBookings],
      ['Rejected Bookings', r.rejectedBookings],
      ['Cancelled Bookings', r.cancelledBookings],
      ['Total Revenue', r.totalRevenue],
    ];

    const csv = rows
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'home-finder-dashboard.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}
