import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { RegisterRequest, RegisterResponse } from '../models/register.interface';
import { LoginRequest, LoginResponse } from '../models/login.interface';

@Service()
export class AuthService {
  private readonly httpClient = inject(HttpClient);

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.httpClient.post<RegisterResponse>(`${environment.base_url}/api/Auth/register`, {
      ...data,
      role: 'Buyer',
    });
  }

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.httpClient.post<LoginResponse>(`${environment.base_url}/api/Auth/login`, data);
  }
}
