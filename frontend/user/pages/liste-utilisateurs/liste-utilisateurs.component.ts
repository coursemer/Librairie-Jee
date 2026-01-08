import { Component, OnInit } from '@angular/core';
import { UserService, Utilisateur } from '../../services/user.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-liste-utilisateurs',
  templateUrl: './liste-utilisateurs.component.html',
  styleUrls: ['./liste-utilisateurs.component.css']
})
export class ListeUtilisateursComponent implements OnInit {

  utilisateurs: Utilisateur[] = [];
  loading = false;
  error?: string;

  constructor(private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading = true;
    this.userService.getAll().subscribe({
      next: res => {
        this.utilisateurs = res;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des utilisateurs.';
        this.loading = false;
      }
    });
  }

  nouveau(): void {
    this.router.navigate(['/user/nouveau']);
  }

  modifier(u: Utilisateur): void {
    if (!u.id) { return; }
    this.router.navigate(['/user', u.id]);
  }

  supprimer(u: Utilisateur): void {
    if (!u.id) { return; }
    if (!confirm('Supprimer cet utilisateur ?')) { return; }
    this.userService.delete(u.id).subscribe({
      next: () => this.charger(),
      error: () => this.error = 'Erreur lors de la suppression.'
    });
  }
}
