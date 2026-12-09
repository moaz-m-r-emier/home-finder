
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface PendingProperty {
  id: number;
  property: string;
  location: string;
  agent: string;
  confidence: number;
  image: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent {

  totalListings = '24,592';
  activeUsers = '148.2k';
  totalVolume = '42.3k';

  properties: PendingProperty[] = [
    {
      id: 1,
      property: '1042 Malibu Point',
      location: 'Los Angeles, CA',
      agent: 'Sarah Jenkins',
      confidence: 95,
      image: 'assets/images/property-1.jpg'
    },
    {
      id: 2,
      property: '45 Maple Street',
      location: 'Austin, TX',
      agent: 'Mike Ross',
      confidence: 82,
      image: 'assets/images/property-2.jpg'
    },
    {
      id: 3,
      property: 'Unit 4B, The Foundry',
      location: 'Brooklyn, NY',
      agent: 'Jessica Pearson',
      confidence: 45,
      image: 'assets/images/property-3.jpg'
    }
  ];

  listingGrowth = [
    { month: 'Jan', value: '4.2k', height: 53 },
    { month: 'Feb', value: '5.4k', height: 68 },
    { month: 'Mar', value: '4.7k', height: 59 },
    { month: 'Apr', value: '6.6k', height: 83 },
    { month: 'May', value: '6.1k', height: 76 },
    { month: 'Jun', value: '8.4k', height: 105 }
  ];

  getConfidenceColor(confidence: number): string {
    if (confidence >= 90) return '#10B981';
    if (confidence >= 70) return '#003D9B';
    return '#F59E0B';
  }

  approveProperty(property: PendingProperty): void {
    this.handlePropertyAction(property, 'approved');
  }

  rejectProperty(property: PendingProperty): void {
    this.handlePropertyAction(property, 'rejected');
  }

  private handlePropertyAction(
    property: PendingProperty,
    action: 'approved' | 'rejected'
  ): void {

    const confirmed = window.confirm(
      `${action === 'approved' ? 'Approve' : 'Reject'} "${property.property}"?`
    );

    if (!confirmed) return;

    // Demo behavior only.
    // Replace with the actual Admin Listings service.
    this.properties = this.properties.filter(
      item => item.id !== property.id
    );

    alert(`${property.property} ${action} (demo only).`);
  }

  exportDashboard(): void {

    const rows = [
      ['Section', 'Name', 'Value', 'Location', 'Agent'],

      ['Statistic', 'Total Listings', this.totalListings, '', ''],
      ['Statistic', 'Active Users', this.activeUsers, '', ''],
      ['Statistic', 'Total Volume', this.totalVolume, '', ''],

      ...this.listingGrowth.map(item => [
        'Listing Growth',
        item.month,
        item.value,
        '',
        ''
      ]),

      ...this.properties.map(item => [
        'Pending Approval',
        item.property,
        `${item.confidence}%`,
        item.location,
        item.agent
      ])
    ];

    const csv = rows
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\r\n');

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'home-finder-dashboard.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

}
