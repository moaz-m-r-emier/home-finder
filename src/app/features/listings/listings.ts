export interface Listings {
  id: number;
  title: string;
  propertyType: string;
  listingType: string;
  price: number;
  city: string;
  address: string | null;
  bedrooms: number;
  bathrooms: number;
  area: number;
  description: string;
  isAvailable: boolean;
  createdAt: string;
  ownerId: number;
  owner: ListingOwner;
}

export interface ListingOwner {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateProperty {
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
}
