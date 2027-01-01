import { OwnerBookingRequest } from './owner-booking-request.model';

/** Temporary UI-only examples. Replace this source with a backend adapter when APIs are confirmed. */
export const OWNER_BOOKING_REQUESTS: OwnerBookingRequest[] = [
  {
    id: 1048,
    property: {
      title: 'Modern Villa with Private Garden',
      location: 'New Cairo, Fifth Settlement',
      imageUrl: '/assets/images/property-details-main.jpg',
      listingType: 'For sale',
    },
    buyer: { name: 'Mariam Hassan', initials: 'MH', imageUrl: '/assets/images/profile messages 1.jpg' },
    bookingDate: '2026-12-28T10:30:00',
    appointmentDate: '2027-01-04',
    appointmentTime: '11:00 AM',
    status: 'Pending',
  },
  {
    id: 1047,
    property: {
      title: 'Bright Apartment near the Park',
      location: 'Sheikh Zayed, Giza',
      imageUrl: '/assets/images/property-details-top.jpg',
      listingType: 'For rent',
    },
    buyer: { name: 'Omar Khaled', initials: 'OK', imageUrl: '/assets/images/profile messages 2.jpg' },
    bookingDate: '2026-12-27T15:15:00',
    appointmentDate: '2027-01-05',
    appointmentTime: '3:30 PM',
    status: 'Pending',
  },
  {
    id: 1042,
    property: {
      title: 'Contemporary Family Home',
      location: 'Maadi, Cairo',
      imageUrl: '/assets/images/property-details-button.jpg',
      listingType: 'For sale',
    },
    buyer: { name: 'Youssef Adel', initials: 'YA' },
    bookingDate: '2026-12-22T09:00:00',
    appointmentDate: '2026-12-30',
    appointmentTime: '12:00 PM',
    status: 'Confirmed',
  },
  {
    id: 1039,
    property: {
      title: 'Quiet Garden Apartment',
      location: 'Heliopolis, Cairo',
      imageUrl: '/assets/images/interior-shared.jpg',
      listingType: 'For rent',
    },
    buyer: { name: 'Nour El Din', initials: 'NE' },
    bookingDate: '2026-12-18T13:45:00',
    appointmentDate: '2026-12-24',
    appointmentTime: '5:00 PM',
    status: 'Rejected',
  },
];
