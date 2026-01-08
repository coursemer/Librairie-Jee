import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, Book } from '../../services/api.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="home-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <h2 class="hero-title">🏛️ Bienvenue dans la Bibliothèque d'Alexandrie</h2>
          <p class="hero-subtitle">
            Découvrez un trésor de connaissances anciennes et modernes, où chaque livre raconte une histoire millénaire.
          </p>
          <div class="hero-actions">
            <a routerLink="/books" class="library-btn">Explorer le Catalogue</a>
            <a routerLink="/users" class="library-btn outline">Devenir Membre</a>
          </div>
        </div>
        <div class="hero-image">
          <div class="ancient-scroll">
            <div class="scroll-content">
              <p>"La bibliothèque d'Alexandrie était le plus grand dépôt de connaissances de l'Antiquité,
              contenant des centaines de milliers de rouleaux."</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Statistics Section -->
      <section class="stats-section">
        <div class="library-card">
          <div class="card-header">
            📊 Statistiques de la Bibliothèque
          </div>
          <div class="card-content">
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-number">{{ totalBooks }}</div>
                <div class="stat-label">Livres Disponibles</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ availableBooks }}</div>
                <div class="stat-label">Exemplaires Disponibles</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ totalUsers }}</div>
                <div class="stat-label">Membres Actifs</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ borrowedBooks }}</div>
                <div class="stat-label">Livres Empruntés</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Featured Books Section -->
      <section class="featured-section">
        <h3 class="section-title">📖 Livres Vedettes</h3>
        <div class="books-showcase" *ngIf="featuredBooks.length > 0; else loading">
          <div class="book-card" *ngFor="let book of featuredBooks" routerLink="/books">
            <div class="book-cover">
              <img *ngIf="book.coverImageUrl" [src]="book.coverImageUrl" [alt]="book.title">
              <div class="book-icon" *ngIf="!book.coverImageUrl">📚</div>
            </div>
            <div class="book-info">
              <h4 class="book-title">{{ book.title }}</h4>
              <p class="book-author" *ngIf="book.authors.length > 0">
                par {{ book.authors.join(', ') }}
              </p>
              <div class="book-meta">
                <span class="availability" [class.available]="book.availableCopies > 0">
                  {{ book.availableCopies }} disponible{{ book.availableCopies > 1 ? 's' : '' }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <ng-template #loading>
          <div class="loading-container">
            <div class="loading-spinner"></div>
            <p>Chargement des livres...</p>
          </div>
        </ng-template>
      </section>

      <!-- About Section -->
      <section class="about-section">
        <div class="library-card">
          <div class="card-header">
            🏛️ À Propos de Notre Bibliothèque
          </div>
          <div class="card-content">
            <div class="about-content">
              <div class="about-text">
                <p>
                  Inspirée de la légendaire Bibliothèque d'Alexandrie, notre institution moderne
                  préserve et partage le savoir accumulé au fil des siècles. Nous offrons une
                  collection exceptionnelle de livres anciens et contemporains, accessible à tous
                  les passionnés de connaissance.
                </p>
                <p>
                  Notre système de gestion avancé vous permet de découvrir, réserver et emprunter
                  des ouvrages avec facilité, tout en préservant l'esprit des grandes bibliothèques
                  de l'Antiquité.
                </p>
              </div>
              <div class="about-features">
                <div class="feature">
                  <span class="feature-icon">📚</span>
                  <h4>Catalogue Extensif</h4>
                  <p>Des milliers d'ouvrages soigneusement sélectionnés</p>
                </div>
                <div class="feature">
                  <span class="feature-icon">👥</span>
                  <h4>Communauté</h4>
                  <p>Rejoignez une communauté de passionnés du savoir</p>
                </div>
                <div class="feature">
                  <span class="feature-icon">⚡</span>
                  <h4>Technologie Moderne</h4>
                  <p>Un système de gestion avancé et intuitif</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .hero-section {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 3rem;
      margin: 3rem 0;
      align-items: center;
    }

    .hero-content {
      .hero-title {
        font-family: 'Cinzel', serif;
        font-size: 2.5rem;
        color: var(--alexandria-text);
        margin-bottom: 1rem;
        line-height: 1.2;
      }

      .hero-subtitle {
        font-size: 1.2rem;
        color: var(--alexandria-text-secondary);
        margin-bottom: 2rem;
        line-height: 1.6;
      }

      .hero-actions {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
      }
    }

    .hero-image {
      .ancient-scroll {
        background: linear-gradient(135deg, #F5DEB3 0%, #DEB887 100%);
        border: 3px solid #8B4513;
        border-radius: 20px;
        padding: 2rem;
        box-shadow: 0 8px 16px rgba(139, 69, 19, 0.3);
        transform: rotate(-2deg);

        .scroll-content {
          background: #FAF0E6;
          padding: 1.5rem;
          border-radius: 10px;
          font-style: italic;
          text-align: center;
          color: #8B4513;
          font-family: 'Cinzel', serif;
        }
      }
    }

    .stats-section {
      margin: 3rem 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 2rem;
      text-align: center;
    }

    .stat-item {
      .stat-number {
        font-family: 'Cinzel', serif;
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--alexandria-primary);
        margin-bottom: 0.5rem;
      }

      .stat-label {
        font-size: 1rem;
        color: var(--alexandria-text-secondary);
        text-transform: uppercase;
        letter-spacing: 1px;
      }
    }

    .featured-section {
      margin: 3rem 0;

      .section-title {
        font-family: 'Cinzel', serif;
        font-size: 2rem;
        color: var(--alexandria-text);
        margin-bottom: 2rem;
        text-align: center;
      }
    }

    .books-showcase {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
    }

    .book-card {
      transition: transform 0.3s ease;

      &:hover {
        transform: translateY(-5px);
      }

      .book-cover {
        height: 180px;
        background: linear-gradient(135deg, var(--alexandria-primary) 0%, var(--alexandria-secondary) 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .book-icon {
          font-size: 3rem;
          opacity: 0.7;
        }
      }

      .book-info {
        padding: 1rem;

        .book-title {
          font-family: 'Cinzel', serif;
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .book-author {
          color: var(--alexandria-text-secondary);
          font-style: italic;
          margin-bottom: 1rem;
        }

        .book-meta {
          .availability {
            font-size: 0.9rem;
            padding: 0.25rem 0.5rem;
            border-radius: 4px;
            background: #DC143C;
            color: white;

            &.available {
              background: #228B22;
            }
          }
        }
      }
    }

    .about-section {
      margin: 3rem 0 5rem 0;
    }

    .about-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3rem;
      align-items: start;

      .about-text {
        p {
          margin-bottom: 1rem;
          line-height: 1.6;
          color: var(--alexandria-text-secondary);
        }
      }

      .about-features {
        display: grid;
        gap: 2rem;

        .feature {
          display: flex;
          align-items: center;
          gap: 1rem;

          .feature-icon {
            font-size: 2rem;
            min-width: 2rem;
          }

          h4 {
            font-family: 'Cinzel', serif;
            color: var(--alexandria-text);
            margin-bottom: 0.25rem;
          }

          p {
            color: var(--alexandria-text-secondary);
            font-size: 0.9rem;
          }
        }
      }
    }

    .loading-container {
      text-align: center;
      padding: 3rem;

      p {
        margin-top: 1rem;
        color: var(--alexandria-text-secondary);
      }
    }

    @media (max-width: 768px) {
      .hero-section {
        grid-template-columns: 1fr;
        gap: 2rem;
        text-align: center;
      }

      .hero-actions {
        justify-content: center;
      }

      .about-content {
        grid-template-columns: 1fr;
        gap: 2rem;
      }

      .books-showcase {
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  totalBooks = 0;
  availableBooks = 0;
  totalUsers = 0;
  borrowedBooks = 0;
  featuredBooks: Book[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadStatistics();
    this.loadFeaturedBooks();
  }

  private loadStatistics() {
    // Load books statistics
    this.apiService.getBooks().subscribe(books => {
      this.totalBooks = books.length;
      this.availableBooks = books.reduce((sum, book) => sum + book.availableCopies, 0);
      this.borrowedBooks = books.reduce((sum, book) => sum + (book.totalCopies - book.availableCopies), 0);
    });

    // Load users statistics
    this.apiService.getUsers().subscribe(users => {
      this.totalUsers = users.length;
    });
  }

  private loadFeaturedBooks() {
    this.apiService.getAvailableBooks().subscribe(books => {
      // Get first 6 available books as featured
      this.featuredBooks = books.slice(0, 6);
    });
  }
}
