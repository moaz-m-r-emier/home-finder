import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import {
  SendMessageRequest,
  SendMessageResponse
} from '../../models/messages/messages.interface';

import { map, Observable } from 'rxjs';

import { environment } from '../../../../environments/environment.development';


// GET بيرجّع sentAt من غير Z رغم إنه UTC (POST بيرجّعه بـ Z)
function asUtc(date: string): string {
  return /(Z|[+-]\d{2}:?\d{2})$/i.test(date) ? date : `${date}Z`;
}


@Service()
export class MessagesService {

  private readonly http = inject(HttpClient);


  // =====================================
  // GET CONVERSATIONS / MESSAGES
  // =====================================

  getConversation(
    propertyId?: number,
    otherUserId?: number
  ): Observable<SendMessageResponse[]> {

    let params = new HttpParams();

    if (propertyId !== undefined && otherUserId !== undefined) {
      params = params.set('propertyId', propertyId);
      params = params.set('otherUserId', otherUserId);
    }

    return this.http
      .get<SendMessageResponse[]>(
        `${environment.base_url}/api/Messages/conversation`,
        { params }
      )
      .pipe(
        map((messages) =>
          messages.map((message) => ({ ...message, sentAt: asUtc(message.sentAt) }))
        )
      );

  }

  // =====================================
  // POST MESSAGE
  // =====================================

  sendMessage(
    payload: SendMessageRequest
  ): Observable<SendMessageResponse> {

    return this.http.post<SendMessageResponse>(
      `${environment.base_url}/api/Messages`,
      payload
    );

  }

}