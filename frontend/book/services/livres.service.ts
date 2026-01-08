import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Livre {
  id: number;
  titre: string;
  auteur: string;
  theme?: string;
  disponible: boolean;
  datePublication?: string;
}

export interface LivreExpire {
  id: number;
  titre: string;
  utilisateurNom: string;
  dateRetourPrevue: string;
  joursDeRetard: number;
}

@Injectable({
  providedIn: 'root'
})
export class LivresService {

  // À adapter : API Gateway ou book-service direct
  private readonly BASE_URL = 'http://localhost:8080/api/livres';

  constructor(private http: HttpClient) {}

  rechercher(term: string): Observable<Livre[]> {
    return this.http.get<Livre[]>(`${this.BASE_URL}?search=${encodeURIComponent(term)}`);
  }

  getById(id: number): Observable<Livre> {
    return this.http.get<Livre>(`${this.BASE_URL}/${id}`);
  }

  getExpires(): Observable<LivreExpire[]> {
    return this.http.get<LivreExpire[]>(`${this.BASE_URL}/expired`);
  }
}
