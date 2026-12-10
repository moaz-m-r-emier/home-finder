export interface CreatePropertyRequest {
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

export interface CreatePropertyResponse {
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
}




export interface UploadPropertyImageResponse {
  message: string;
  id: number;
  propertyId: number;
  imageUrl: string;
}