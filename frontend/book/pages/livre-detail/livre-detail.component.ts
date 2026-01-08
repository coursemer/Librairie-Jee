import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LivresService, Livre } from '../../services/livres.service';

@Component({
  selector: 'app-livre-detail',
  templateUrl: './livre-detail.component.html',
  styleUrls: ['./livre-detail.component.css']
})
export class LivreDetailComponent implements OnInit {

  livre?: Livre;
  loading = false;
  error?: string;

  constructor(
    private route: ActivatedRoute,
    private livresService: LivresService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.chargerLivre(id);
    } else {
      this.error = 'Identifiant de livre invalide.';
    }
  }

  chargerLivre(id: number): void {
    this.loading = true;
    this.livresService.getById(id).subscribe({
      next: res => {
        this.livre = res;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement du livre.';
        this.loading = false;
      }
    });
  }

  emprunter(): void {
    // Plus tard : redirection vers le module emprunts.
  }
}
