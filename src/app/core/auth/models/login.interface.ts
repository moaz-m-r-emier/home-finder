export interface LoginResponse {
  message: string;
  token: string;
  expiration: string;
  id: number;
  fullName: string;
  email: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
