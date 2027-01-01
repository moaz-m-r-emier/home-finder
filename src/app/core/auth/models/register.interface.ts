

export interface RegisterResponse {
  message: string
  id: number
  fullName: string
  email: string
  role: string
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  role: 'Buyer' | 'Owner';
}