import { Component, OnInit } from '@angular/core';
import { LivresService, LivreExpire } from '../../services/livres.service';

@Component({
  selector: 'app-livres-expires',
  templateUrl: './livres-expires.component.html',
  styleUrls: ['./livres-expires.component.css']
})
export class LivresExpiresComponent implements OnInit {

  livres: LivreExpire[] = [];
  loading = false;
  error?: string;

  constructor(private livresService: LivresService) {}

  ngOnInit(): void {
    this.chargerLivresExpires();
  }

  chargerLivresExpires(): void {
    this.loading = true;
    this.livresService.getExpires().subscribe({
      next: res => {
        this.livres = res;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des livres expirés.';
        this.loading = false;
      }
    });
  }
}
