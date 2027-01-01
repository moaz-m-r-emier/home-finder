export interface SendMessageRequest {
  propertyId: number;
  receiverId: number;
  content: string;
}

export interface SendMessageResponse {
  message?: string;
  id: number;
  senderId: number;
  receiverId: number;
  propertyId: number;
  content: string;
  isRead?: boolean;
  sentAt: string;
}