import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-container">
      <header class="library-header">
        <h1>📚 Bibliothèque d'Alexandrie</h1>
        <p>Le savoir antique à portée de main moderne</p>
      </header>

      <nav class="library-nav">
        <div class="container">
          <a routerLink="/" routerLinkActive="active" class="nav-link">Accueil</a>
          <a routerLink="/books" routerLinkActive="active" class="nav-link">Catalogue</a>
          <a routerLink="/users" routerLinkActive="active" class="nav-link">Utilisateurs</a>
          <a routerLink="/loans" routerLinkActive="active" class="nav-link">Emprunts</a>
        </div>
      </nav>

      <main class="library-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      gap: 2rem;
      padding: 0 2rem;
    }

    @media (max-width: 768px) {
      .container {
        flex-direction: column;
        padding: 0 1rem;
        gap: 0;

        .nav-link {
          text-align: center;
          padding: 0.75rem 1rem;
        }
      }
    }
  `]
})
export class AppComponent {
  title = 'Bibliothèque d\'Alexandrie';
}
