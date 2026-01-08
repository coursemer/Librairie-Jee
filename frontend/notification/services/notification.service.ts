import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface NotificationItem {
  id: number;
  type: string;
  message: string;
  dateEnvoi: string;
  statut: 'LU' | 'NON_LU' | 'ERREUR';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {

  // À adapter : API Gateway ou notification-service
  private readonly BASE_URL = 'http://localhost:8083/api/notifications';

  constructor(private http: HttpClient) {}

  getMesNotifications(): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>(`${this.BASE_URL}/moi`);
  }

  marquerCommeLue(id: number): Observable<void> {
    return this.http.post<void>(`${this.BASE_URL}/${id}/lue`, {});
  }

  getToutesNotifications(): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>(this.BASE_URL);
  }
}
