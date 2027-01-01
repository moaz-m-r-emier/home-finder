export interface PropertyOwner {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
}

export interface Property {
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
  owner?: PropertyOwner | null;
}
