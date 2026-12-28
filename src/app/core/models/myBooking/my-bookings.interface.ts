export interface BookingPropertyImage {
  id: number;
  imageUrl: string;
  propertyId: number;
  createdAt: string;
}

export interface BookingProperty {
  id: number;
  title: string;
  propertyType: string;
  listingType: string;
  price: number;
  city: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  description: string;
  isAvailable: boolean;
  createdAt: string;
  ownerId: number;
  owner: null;
  images: BookingPropertyImage[];
}

export interface Booking {
  id: number;
  userId: number;
  user: null;
  propertyId: number;
  property: BookingProperty;
  bookingDate: string;
  notes: string;
  status: 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled';
  createdAt: string;
}