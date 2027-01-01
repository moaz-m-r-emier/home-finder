
export interface Property {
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
  owner?: PropertyOwner | null;
}

export type PropertySearchResponse = Property[];


export interface PropertyOwner {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}


export interface PropertySearchParams {
  keyword?: string;
  city?: string;
  propertyType?: string;
  listingType?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  minArea?: number;
  maxArea?: number;
  sortBy?: string;
}