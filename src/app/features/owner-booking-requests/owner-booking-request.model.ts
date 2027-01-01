export type OwnerBookingStatus = 'Pending' | 'Confirmed' | 'Rejected';

export interface OwnerBookingRequest {
  id: number;
  property: {
    title: string;
    location: string;
    imageUrl: string;
    listingType: 'For sale' | 'For rent';
  };
  buyer: {
    name: string;
    initials: string;
    imageUrl?: string;
  };
  bookingDate: string;
  appointmentDate: string;
  appointmentTime: string;
  status: OwnerBookingStatus;
}
