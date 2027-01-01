import { isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';

import { ReportsService, UsersReport } from '../../core/services/reports/reports.service';

interface UserStat {
  label: string;
  value: number;
  icon: string;
  iconBg: string;
  iconColor: string;
}

@Component({
  imports: [],
  selector: 'app-users',
  styleUrl: './users.component.css',
  templateUrl: './users.component.html',
})
export class UsersComponent implements OnInit {
  private readonly reportsService = inject(ReportsService);
  private readonly platformId = inject(PLATFORM_ID);

  report = signal<UsersReport | null>(null);
  isLoading = signal(false);
  errorMessage = signal('');

  stats = computed<UserStat[]>(() => {
    const r = this.report();
    if (!r) return [];

    return [
      { label: 'Total Users', value: r.totalUsers, icon: 'fa-users', iconBg: '#DBEAFE', iconColor: '#1E3A8A' },
      { label: 'Buyers', value: r.buyers, icon: 'fa-cart-shopping', iconBg: '#EDE9FE', iconColor: '#581C87' },
      { label: 'Owners', value: r.owners, icon: 'fa-house-user', iconBg: '#FEF3C7', iconColor: '#B45309' },
      { label: 'Admins', value: r.admins, icon: 'fa-user-shield', iconBg: '#FCE7F3', iconColor: '#BE185D' },
      { label: 'Active Users', value: r.activeUsers, icon: 'fa-circle-check', iconBg: '#D1FAE5', iconColor: '#047857' },
      { label: 'Inactive Users', value: r.inactiveUsers, icon: 'fa-ban', iconBg: '#FEE2E2', iconColor: '#DC2626' },
    ];
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.reportsService.getUsers().subscribe({
      next: (report) => {
        this.report.set(report);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load users data.');
        this.isLoading.set(false);
      },
    });
  }

  exportUsers(): void {
    if (!this.report() || !isPlatformBrowser(this.platformId)) return;

    const rows = [['Metric', 'Value'], ...this.stats().map((s) => [s.label, s.value])];
    const csv = rows
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'home-finder-users.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}
