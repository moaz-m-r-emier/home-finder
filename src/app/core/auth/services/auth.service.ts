import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Service()
export class AuthService {

      private readonly httpClient = inject(HttpClient);


  register(data: object): Observable<any> {
    return this.httpClient.post(
      `${environment.base_url}/api/Auth/register`,
      data
    );
  }


      login(data: object): Observable<any> {
    return this.httpClient.post(
      `${environment.base_url}/api/Auth/login`,
      data
    );
  }
}
