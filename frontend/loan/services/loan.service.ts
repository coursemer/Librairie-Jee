import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Emprunt {
  id: number;
  livreId: number;
  livreTitre?: string;
  utilisateurId: number;
  utilisateurNom?: string;
  dateEmprunt: string;
  dateRetourPrevue: string;
  dateRetourEffective?: string;
  statut: 'EN_COURS' | 'RETOURNE' | 'EXPIRE';
}

@Injectable({ providedIn: 'root' })
export class LoanService {

  // À adapter à ton API Gateway ou loan-service
  private readonly BASE_URL = 'http://localhost:8081/api/emprunts';

  constructor(private http: HttpClient) {}

  getMesEmprunts(): Observable<Emprunt[]> {
    return this.http.get<Emprunt[]>(`${this.BASE_URL}/moi`);
  }

  getTousEmprunts(): Observable<Emprunt[]> {
    return this.http.get<Emprunt[]>(this.BASE_URL);
  }

  retourner(id: number): Observable<void> {
    return this.http.post<void>(`${this.BASE_URL}/${id}/retour`, {});
  }
}
