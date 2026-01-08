import { Component } from '@angular/core';
import { LivresService, Livre } from '../../services/livres.service';

@Component({
  selector: 'app-recherche-livres',
  templateUrl: './recherche-livres.component.html',
  styleUrls: ['./recherche-livres.component.css']
})
export class RechercheLivresComponent {

  searchTerm = '';
  resultats: Livre[] = [];
  loading = false;
  error?: string;

  constructor(private livresService: LivresService) {}

  search(): void {
    this.error = undefined;

    if (!this.searchTerm.trim()) {
      this.resultats = [];
      return;
    }

    this.loading = true;
    this.livresService.rechercher(this.searchTerm).subscribe({
      next: res => {
        this.resultats = res;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors de la recherche des livres.';
        this.loading = false;
      }
    });
  }
}
