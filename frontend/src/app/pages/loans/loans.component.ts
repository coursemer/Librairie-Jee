import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loans',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loans-container">
      <div class="library-card">
        <div class="card-header">
          📖 Gestion des Emprunts
        </div>
        <div class="card-content">
          <p>Système de gestion des emprunts en cours de développement.</p>
          <div class="coming-soon">
            <div class="icon">📚</div>
            <h3>Bientôt disponible</h3>
            <p>Fonctionnalités d'emprunt et de retour de livres.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .loans-container {
      max-width: 800px;
      margin: 0 auto;
    }

    .coming-soon {
      text-align: center;
      padding: 3rem;

      .icon {
        font-size: 4rem;
        margin-bottom: 1rem;
        opacity: 0.7;
      }

      h3 {
        font-family: 'Cinzel', serif;
        color: var(--alexandria-text);
        margin-bottom: 1rem;
      }

      p {
        color: var(--alexandria-text-secondary);
      }
    }
  `]
})
export class LoansComponent {}
