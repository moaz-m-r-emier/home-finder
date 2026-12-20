import { Listings } from '../listings/listings';

export interface Saved {
  id: number;
  createdAt: string;
  property: Listings;
}

export interface SavedResponse {
  message: string;
  id?: number;
  userId?: number;
  propertyId?: number;
}
