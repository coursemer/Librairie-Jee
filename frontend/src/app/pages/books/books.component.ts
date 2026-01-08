import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Book } from '../../services/api.service';

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="books-container">
      <!-- Search Section -->
      <div class="search-section">
        <div class="search-container">
          <input
            type="text"
            class="search-input"
            placeholder="Rechercher par titre, auteur, ISBN..."
            [(ngModel)]="searchQuery"
            (input)="onSearchInput()"
          >
          <button class="search-btn" (click)="performSearch()">🔍</button>
        </div>

        <div class="filter-controls">
          <select class="filter-select" [(ngModel)]="selectedCategory" (change)="filterByCategory()">
            <option value="">Toutes les catégories</option>
            <option *ngFor="let category of categories" [value]="category">{{ category }}</option>
          </select>

          <select class="filter-select" [(ngModel)]="sortBy" (change)="sortBooks()">
            <option value="title">Trier par titre</option>
            <option value="author">Trier par auteur</option>
            <option value="date">Trier par date</option>
            <option value="availability">Disponibilité</option>
          </select>

          <label class="filter-checkbox">
            <input type="checkbox" [(ngModel)]="showAvailableOnly" (change)="filterAvailable()">
            Disponibles uniquement
          </label>
        </div>
      </div>

      <!-- Books Grid -->
      <div class="books-section">
        <div class="books-header">
          <h2 class="section-title">📚 Catalogue des Livres</h2>
          <span class="results-count">{{ filteredBooks.length }} livre{{ filteredBooks.length > 1 ? 's' : '' }} trouvé{{ filteredBooks.length > 1 ? 's' : '' }}</span>
        </div>

        <div class="books-grid" *ngIf="filteredBooks.length > 0; else noResults">
          <div class="book-card" *ngFor="let book of paginatedBooks" (click)="selectBook(book)">
            <div class="book-cover">
              <img *ngIf="book.coverImageUrl" [src]="book.coverImageUrl" [alt]="book.title">
              <div class="book-placeholder" *ngIf="!book.coverImageUrl">
                <div class="book-icon">📖</div>
                <div class="book-spine"></div>
              </div>
            </div>

            <div class="book-info">
              <h3 class="book-title">{{ book.title }}</h3>
              <p class="book-authors" *ngIf="book.authors.length > 0">
                par {{ book.authors.join(', ') }}
              </p>
              <p class="book-isbn">ISBN: {{ book.isbn }}</p>

              <div class="book-details">
                <span class="detail-item">
                  📄 {{ book.pageCount }} pages
                </span>
                <span class="detail-item">
                  🌍 {{ book.language }}
                </span>
              </div>

              <div class="book-categories" *ngIf="book.categories.length > 0">
                <span class="category-tag" *ngFor="let category of book.categories">
                  {{ category }}
                </span>
              </div>

              <div class="availability-status">
                <span class="availability-badge" [class.available]="book.availableCopies > 0" [class.unavailable]="book.availableCopies === 0">
                  {{ book.availableCopies > 0 ? 'Disponible' : 'Indisponible' }}
                  ({{ book.availableCopies }}/{{ book.totalCopies }})
                </span>
              </div>
            </div>
          </div>
        </div>

        <ng-template #noResults>
          <div class="no-results">
            <div class="no-results-icon">📚</div>
            <h3>Aucun livre trouvé</h3>
            <p>Essayez de modifier vos critères de recherche.</p>
          </div>
        </ng-template>

        <!-- Pagination -->
        <div class="pagination" *ngIf="totalPages > 1">
          <button
            class="page-btn"
            [disabled]="currentPage === 0"
            (click)="goToPage(currentPage - 1)"
          >
            ‹ Précédent
          </button>

          <span class="page-info">
            Page {{ currentPage + 1 }} sur {{ totalPages }}
          </span>

          <button
            class="page-btn"
            [disabled]="currentPage === totalPages - 1"
            (click)="goToPage(currentPage + 1)"
          >
            Suivant ›
          </button>
        </div>
      </div>

      <!-- Book Detail Modal -->
      <div class="modal-overlay" *ngIf="selectedBook" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ selectedBook.title }}</h3>
            <button class="close-btn" (click)="closeModal()">✕</button>
          </div>

          <div class="modal-body">
            <div class="book-detail-grid">
              <div class="book-cover-large">
                <img *ngIf="selectedBook.coverImageUrl" [src]="selectedBook.coverImageUrl" [alt]="selectedBook.title">
                <div class="book-placeholder-large" *ngIf="!selectedBook.coverImageUrl">
                  <div class="book-icon-large">📚</div>
                </div>
              </div>

              <div class="book-details-full">
                <div class="detail-row">
                  <strong>Auteurs:</strong>
                  <span>{{ selectedBook.authors.length > 0 ? selectedBook.authors.join(', ') : 'Non spécifié' }}</span>
                </div>

                <div class="detail-row">
                  <strong>ISBN:</strong>
                  <span>{{ selectedBook.isbn }}</span>
                </div>

                <div class="detail-row">
                  <strong>Éditeur:</strong>
                  <span>{{ selectedBook.publisher || 'Non spécifié' }}</span>
                </div>

                <div class="detail-row">
                  <strong>Date de publication:</strong>
                  <span>{{ selectedBook.publicationDate | date:'dd/MM/yyyy' }}</span>
                </div>

                <div class="detail-row">
                  <strong>Langue:</strong>
                  <span>{{ selectedBook.language }}</span>
                </div>

                <div class="detail-row">
                  <strong>Pages:</strong>
                  <span>{{ selectedBook.pageCount }}</span>
                </div>

                <div class="detail-row">
                  <strong>Exemplaires:</strong>
                  <span>{{ selectedBook.availableCopies }} disponibles sur {{ selectedBook.totalCopies }}</span>
                </div>

                <div class="detail-row" *ngIf="selectedBook.categories.length > 0">
                  <strong>Catégories:</strong>
                  <div class="categories-list">
                    <span class="category-tag" *ngFor="let category of selectedBook.categories">{{ category }}</span>
                  </div>
                </div>

                <div class="book-description" *ngIf="selectedBook.description">
                  <strong>Description:</strong>
                  <p>{{ selectedBook.description }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button
              class="library-btn"
              [disabled]="selectedBook.availableCopies === 0"
              (click)="borrowBook(selectedBook)"
            >
              {{ selectedBook.availableCopies > 0 ? 'Emprunter ce livre' : 'Indisponible' }}
            </button>
            <button class="library-btn outline" (click)="closeModal()">Fermer</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .books-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .search-section {
      margin-bottom: 3rem;

      .search-container {
        display: flex;
        align-items: center;
        margin-bottom: 2rem;

        .search-input {
          flex: 1;
          padding: 0.75rem 1rem;
          border: 2px solid var(--alexandria-secondary);
          border-radius: 25px 0 0 25px;
          font-size: 1rem;
          outline: none;
          transition: border-color 0.3s ease;

          &:focus {
            border-color: var(--alexandria-primary);
          }
        }

        .search-btn {
          padding: 0.75rem 1.5rem;
          background: var(--alexandria-primary);
          color: white;
          border: none;
          border-radius: 0 25px 25px 0;
          cursor: pointer;
          transition: background-color 0.3s ease;

          &:hover {
            background: var(--alexandria-secondary);
          }
        }
      }

      .filter-controls {
        display: flex;
        gap: 1rem;
        align-items: center;
        flex-wrap: wrap;

        .filter-select {
          padding: 0.5rem 1rem;
          border: 2px solid var(--alexandria-secondary);
          border-radius: 8px;
          background: var(--alexandria-surface);
          font-family: 'Lato', sans-serif;
          cursor: pointer;
          outline: none;
          transition: border-color 0.3s ease;

          &:focus {
            border-color: var(--alexandria-primary);
          }
        }

        .filter-checkbox {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: 'Lato', sans-serif;
          cursor: pointer;

          input[type="checkbox"] {
            width: 18px;
            height: 18px;
            cursor: pointer;
          }
        }
      }
    }

    .books-section {
      .books-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;

        .section-title {
          font-family: 'Cinzel', serif;
          font-size: 2rem;
          color: var(--alexandria-text);
        }

        .results-count {
          color: var(--alexandria-text-secondary);
          font-style: italic;
        }
      }
    }

    .books-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .book-card {
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 16px rgba(139, 69, 19, 0.3);
      }

      .book-cover {
        height: 200px;
        background: linear-gradient(135deg, var(--alexandria-primary) 0%, var(--alexandria-secondary) 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
        border-radius: 8px 8px 0 0;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .book-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;

          .book-icon {
            font-size: 4rem;
            opacity: 0.7;
          }

          .book-spine {
            position: absolute;
            right: 0;
            top: 0;
            bottom: 0;
            width: 20px;
            background: rgba(0,0,0,0.2);
          }
        }
      }

      .book-info {
        padding: 1rem;
        background: var(--alexandria-surface);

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

        .book-authors {
          color: var(--alexandria-text-secondary);
          font-style: italic;
          margin-bottom: 0.5rem;
        }

        .book-isbn {
          font-size: 0.9rem;
          color: var(--alexandria-text-secondary);
          margin-bottom: 0.5rem;
        }

        .book-details {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;

          .detail-item {
            font-size: 0.85rem;
            color: var(--alexandria-text-secondary);
          }
        }

        .book-categories {
          margin-bottom: 1rem;

          .category-tag {
            display: inline-block;
            background: var(--alexandria-accent);
            color: white;
            padding: 0.25rem 0.5rem;
            border-radius: 4px;
            font-size: 0.8rem;
            margin-right: 0.5rem;
            margin-bottom: 0.25rem;
          }
        }

        .availability-status {
          .availability-badge {
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-size: 0.9rem;
            font-weight: 500;

            &.available {
              background: #228B22;
              color: white;
            }

            &.unavailable {
              background: #DC143C;
              color: white;
            }
          }
        }
      }
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 2rem;
      margin-top: 3rem;

      .page-btn {
        padding: 0.75rem 1.5rem;
        background: var(--alexandria-primary);
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-family: 'Cinzel', serif;
        transition: background-color 0.3s ease;

        &:hover:not(:disabled) {
          background: var(--alexandria-secondary);
        }

        &:disabled {
          background: var(--alexandria-text-secondary);
          cursor: not-allowed;
        }
      }

      .page-info {
        font-family: 'Cinzel', serif;
        color: var(--alexandria-text);
      }
    }

    .no-results {
      text-align: center;
      padding: 4rem 2rem;

      .no-results-icon {
        font-size: 5rem;
        margin-bottom: 1rem;
        opacity: 0.5;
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

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 2rem;
    }

    .modal-content {
      background: var(--alexandria-surface);
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
      max-width: 800px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;

      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        border-bottom: 2px solid var(--alexandria-secondary);

        h3 {
          font-family: 'Cinzel', serif;
          color: var(--alexandria-text);
          margin: 0;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: var(--alexandria-text-secondary);
          padding: 0.5rem;
          border-radius: 50%;
          transition: background-color 0.3s ease;

          &:hover {
            background: rgba(139, 69, 19, 0.1);
          }
        }
      }

      .modal-body {
        padding: 1.5rem;

        .book-detail-grid {
          display: grid;
          grid-template-columns: 250px 1fr;
          gap: 2rem;

          .book-cover-large {
            img {
              width: 100%;
              border-radius: 8px;
              box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            }

            .book-placeholder-large {
              height: 300px;
              background: linear-gradient(135deg, var(--alexandria-primary) 0%, var(--alexandria-secondary) 100%);
              border-radius: 8px;
              display: flex;
              align-items: center;
              justify-content: center;

              .book-icon-large {
                font-size: 6rem;
                opacity: 0.7;
              }
            }
          }

          .book-details-full {
            .detail-row {
              display: flex;
              margin-bottom: 1rem;
              align-items: flex-start;

              strong {
                min-width: 140px;
                color: var(--alexandria-text);
                font-family: 'Cinzel', serif;
              }

              span {
                color: var(--alexandria-text-secondary);
              }

              .categories-list {
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
              }
            }

            .book-description {
              margin-top: 1.5rem;

              strong {
                display: block;
                margin-bottom: 0.5rem;
                font-family: 'Cinzel', serif;
                color: var(--alexandria-text);
              }

              p {
                line-height: 1.6;
                color: var(--alexandria-text-secondary);
              }
            }
          }
        }
      }

      .modal-footer {
        padding: 1.5rem;
        border-top: 2px solid var(--alexandria-secondary);
        display: flex;
        justify-content: flex-end;
        gap: 1rem;
      }
    }

    @media (max-width: 768px) {
      .books-grid {
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      }

      .filter-controls {
        flex-direction: column;
        align-items: stretch;

        .filter-select {
          width: 100%;
        }
      }

      .modal-content {
        margin: 1rem;
        max-height: calc(100vh - 2rem);

        .modal-body .book-detail-grid {
          grid-template-columns: 1fr;
          gap: 1rem;
        }
      }
    }
  `]
})
export class BooksComponent implements OnInit {
  allBooks: Book[] = [];
  filteredBooks: Book[] = [];
  paginatedBooks: Book[] = [];
  categories: string[] = [];

  searchQuery = '';
  selectedCategory = '';
  sortBy = 'title';
  showAvailableOnly = false;

  selectedBook: Book | null = null;

  currentPage = 0;
  itemsPerPage = 12;
  totalPages = 0;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadBooks();
  }

  private loadBooks() {
    this.apiService.getBooks().subscribe(books => {
      this.allBooks = books;
      this.extractCategories();
      this.applyFilters();
    });
  }

  private extractCategories() {
    const categorySet = new Set<string>();
    this.allBooks.forEach(book => {
      book.categories.forEach(category => categorySet.add(category));
    });
    this.categories = Array.from(categorySet).sort();
  }

  onSearchInput() {
    if (this.searchQuery.length >= 3 || this.searchQuery.length === 0) {
      this.applyFilters();
    }
  }

  performSearch() {
    this.applyFilters();
  }

  filterByCategory() {
    this.applyFilters();
  }

  filterAvailable() {
    this.applyFilters();
  }

  sortBooks() {
    this.applyFilters();
  }

  private applyFilters() {
    let filtered = [...this.allBooks];

    // Search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(book =>
        book.title.toLowerCase().includes(query) ||
        book.authors.some(author => author.toLowerCase().includes(query)) ||
        book.isbn.toLowerCase().includes(query) ||
        book.description?.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (this.selectedCategory) {
      filtered = filtered.filter(book =>
        book.categories.includes(this.selectedCategory)
      );
    }

    // Availability filter
    if (this.showAvailableOnly) {
      filtered = filtered.filter(book => book.availableCopies > 0);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'author':
          const authorA = a.authors[0] || '';
          const authorB = b.authors[0] || '';
          return authorA.localeCompare(authorB);
        case 'date':
          return new Date(b.publicationDate).getTime() - new Date(a.publicationDate).getTime();
        case 'availability':
          return b.availableCopies - a.availableCopies;
        default: // title
          return a.title.localeCompare(b.title);
      }
    });

    this.filteredBooks = filtered;
    this.totalPages = Math.ceil(this.filteredBooks.length / this.itemsPerPage);
    this.currentPage = 0;
    this.updatePagination();
  }

  private updatePagination() {
    const startIndex = this.currentPage * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedBooks = this.filteredBooks.slice(startIndex, endIndex);
  }

  goToPage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  selectBook(book: Book) {
    this.selectedBook = book;
  }

  closeModal() {
    this.selectedBook = null;
  }

  borrowBook(book: Book) {
    if (book.availableCopies > 0) {
      // TODO: Implement loan functionality
      alert(`Fonction d'emprunt à implémenter. Livre: ${book.title}`);
    }
  }
}
