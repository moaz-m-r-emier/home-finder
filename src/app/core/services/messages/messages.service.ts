import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { SendMessageRequest, SendMessageResponse } from '../../models/messages/messages.interface';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Service()
export class MessagesService {
      private readonly http = inject(HttpClient);




  sendMessage(
    payload: SendMessageRequest
  ): Observable<SendMessageResponse> {

    return this.http.post<SendMessageResponse>(
      `${environment.base_url}/api/Messages`,
      payload
    );

  }

}
