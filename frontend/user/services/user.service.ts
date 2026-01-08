import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Utilisateur {
  id?: number;
  nom: string;
  email: string;
  roles: string[];
  actif: boolean;
}

@Injectable({ providedIn: 'root' })
export class UserService {

  // À adapter : API Gateway ou user/compte-service
  private readonly BASE_URL = 'http://localhost:8082/api/utilisateurs';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(this.BASE_URL);
  }

  getById(id: number): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.BASE_URL}/${id}`);
  }

  create(user: Utilisateur): Observable<Utilisateur> {
    return this.http.post<Utilisateur>(this.BASE_URL, user);
  }

  update(id: number, user: Utilisateur): Observable<Utilisateur> {
    return this.http.put<Utilisateur>(`${this.BASE_URL}/${id}`, user);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.BASE_URL}/${id}`);
  }
}
