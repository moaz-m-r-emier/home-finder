export interface PropertyImage {
  id: number;
  imageUrl: string;
  propertyId: number;
  createdAt: string;
}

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

  images: PropertyImage[];

  owner?: {
    id: number;
    fullName: string;
    email: string;
    phoneNumber: string;
    role: string;
    isActive: boolean;
    createdAt: string;
  };
}

export interface PropertySearchParams {
  keyword?: string;
  city?: string;
  propertyType?: string;
  minPrice?: number;
  maxPrice?: number;
}
