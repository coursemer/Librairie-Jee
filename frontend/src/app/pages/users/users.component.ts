import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, User, UserRequest } from '../../services/api.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="users-container">
      <!-- Header Section -->
      <div class="users-header">
        <h2 class="section-title">👥 Gestion des Utilisateurs</h2>
        <button class="library-btn" (click)="showAddUserModal = true">Ajouter un Utilisateur</button>
      </div>

      <!-- Search and Filter Section -->
      <div class="search-section">
        <div class="search-container">
          <input
            type="text"
            class="search-input"
            placeholder="Rechercher par nom, email..."
            [(ngModel)]="searchQuery"
            (input)="filterUsers()"
          >
        </div>

        <div class="filter-controls">
          <label class="filter-checkbox">
            <input type="checkbox" [(ngModel)]="showActiveOnly" (change)="filterUsers()">
            Membres actifs uniquement
          </label>
        </div>
      </div>

      <!-- Users List -->
      <div class="users-section">
        <div class="users-grid" *ngIf="filteredUsers.length > 0; else noUsers">
          <div class="user-card" *ngFor="let user of paginatedUsers">
            <div class="user-header">
              <div class="user-avatar">
                {{ getInitials(user.firstName, user.lastName) }}
              </div>
              <div class="user-basic-info">
                <h3 class="user-name">{{ user.firstName }} {{ user.lastName }}</h3>
                <p class="user-email">{{ user.email }}</p>
                <span class="user-status" [class.active]="user.active" [class.inactive]="!user.active">
                  {{ user.active ? 'Actif' : 'Inactif' }}
                </span>
              </div>
            </div>

            <div class="user-details">
              <div class="detail-row">
                <span class="detail-label">📞 Téléphone:</span>
                <span class="detail-value">{{ user.phoneNumber || 'Non spécifié' }}</span>
              </div>

              <div class="detail-row">
                <span class="detail-label">🏠 Adresse:</span>
                <span class="detail-value">{{ user.address || 'Non spécifiée' }}</span>
              </div>

              <div class="detail-row">
                <span class="detail-label">📅 Membre depuis:</span>
                <span class="detail-value">{{ user.membershipDate | date:'dd/MM/yyyy' }}</span>
              </div>

              <div class="detail-row">
                <span class="detail-label">🆔 ID:</span>
                <span class="detail-value">{{ user.id }}</span>
              </div>
            </div>

            <div class="user-actions">
              <button class="action-btn edit-btn" (click)="editUser(user)">✏️ Modifier</button>
              <button
                class="action-btn delete-btn"
                (click)="deleteUser(user)"
                [disabled]="!user.active"
              >
                🗑️ {{ user.active ? 'Désactiver' : 'Supprimer' }}
              </button>
            </div>
          </div>
        </div>

        <ng-template #noUsers>
          <div class="no-users">
            <div class="no-users-icon">👥</div>
            <h3>Aucun utilisateur trouvé</h3>
            <p>Commencez par ajouter un nouveau membre.</p>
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

      <!-- Add/Edit User Modal -->
      <div class="modal-overlay" *ngIf="showAddUserModal || editingUser" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editingUser ? 'Modifier l\'utilisateur' : 'Ajouter un nouvel utilisateur' }}</h3>
            <button class="close-btn" (click)="closeModal()">✕</button>
          </div>

          <form class="user-form" (ngSubmit)="saveUser()">
            <div class="form-row">
              <div class="form-group">
                <label for="firstName">Prénom *</label>
                <input
                  id="firstName"
                  type="text"
                  [(ngModel)]="userForm.firstName"
                  name="firstName"
                  required
                  placeholder="Entrez le prénom"
                >
              </div>

              <div class="form-group">
                <label for="lastName">Nom *</label>
                <input
                  id="lastName"
                  type="text"
                  [(ngModel)]="userForm.lastName"
                  name="lastName"
                  required
                  placeholder="Entrez le nom"
                >
              </div>
            </div>

            <div class="form-group">
              <label for="email">Email *</label>
              <input
                id="email"
                type="email"
                [(ngModel)]="userForm.email"
                name="email"
                required
                placeholder="Entrez l'adresse email"
                [disabled]="editingUser"
              >
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="phoneNumber">Téléphone</label>
                <input
                  id="phoneNumber"
                  type="tel"
                  [(ngModel)]="userForm.phoneNumber"
                  name="phoneNumber"
                  placeholder="Entrez le numéro de téléphone"
                >
              </div>

              <div class="form-group">
                <label for="active">Statut</label>
                <select id="active" [(ngModel)]="userForm.active" name="active">
                  <option [value]="true">Actif</option>
                  <option [value]="false">Inactif</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="address">Adresse</label>
              <textarea
                id="address"
                [(ngModel)]="userForm.address"
                name="address"
                rows="3"
                placeholder="Entrez l'adresse complète"
              ></textarea>
            </div>

            <div class="form-actions">
              <button type="button" class="library-btn outline" (click)="closeModal()">Annuler</button>
              <button type="submit" class="library-btn" [disabled]="!isFormValid()">
                {{ editingUser ? 'Modifier' : 'Ajouter' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div class="modal-overlay" *ngIf="userToDelete" (click)="cancelDelete()">
        <div class="modal-content confirm-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Confirmer l'action</h3>
            <button class="close-btn" (click)="cancelDelete()">✕</button>
          </div>

          <div class="modal-body">
            <p>
              Êtes-vous sûr de vouloir {{ userToDelete.active ? 'désactiver' : 'supprimer définitivement' }}
              l'utilisateur <strong>{{ userToDelete.firstName }} {{ userToDelete.lastName }}</strong> ?
            </p>
            <p class="warning-text" *ngIf="userToDelete.active">
              ⚠️ Cette action peut être annulée en réactivant l'utilisateur plus tard.
            </p>
            <p class="warning-text" *ngIf="!userToDelete.active">
              ⚠️ Cette action est irréversible et supprimera définitivement l'utilisateur.
            </p>
          </div>

          <div class="modal-footer">
            <button class="library-btn outline" (click)="cancelDelete()">Annuler</button>
            <button
              class="library-btn delete-confirm-btn"
              (click)="confirmDelete()"
            >
              {{ userToDelete.active ? 'Désactiver' : 'Supprimer définitivement' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .users-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .users-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;

      .section-title {
        font-family: 'Cinzel', serif;
        font-size: 2rem;
        color: var(--alexandria-text);
      }
    }

    .search-section {
      margin-bottom: 2rem;

      .search-container {
        margin-bottom: 1rem;

        .search-input {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 2px solid var(--alexandria-secondary);
          border-radius: 8px;
          font-size: 1rem;
          outline: none;
          transition: border-color 0.3s ease;

          &:focus {
            border-color: var(--alexandria-primary);
          }
        }
      }

      .filter-controls {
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

    .users-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .user-card {
      background: var(--alexandria-surface);
      border: 2px solid var(--alexandria-secondary);
      border-radius: 12px;
      overflow: hidden;
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 16px rgba(139, 69, 19, 0.3);
      }

      .user-header {
        background: linear-gradient(135deg, var(--alexandria-primary) 0%, var(--alexandria-secondary) 100%);
        color: white;
        padding: 1.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;

        .user-avatar {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 600;
          font-family: 'Cinzel', serif;
        }

        .user-basic-info {
          flex: 1;

          .user-name {
            font-family: 'Cinzel', serif;
            font-size: 1.2rem;
            margin-bottom: 0.25rem;
          }

          .user-email {
            opacity: 0.9;
            margin-bottom: 0.5rem;
          }

          .user-status {
            padding: 0.25rem 0.75rem;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 500;

            &.active {
              background: rgba(34, 139, 34, 0.8);
            }

            &.inactive {
              background: rgba(220, 20, 60, 0.8);
            }
          }
        }
      }

      .user-details {
        padding: 1.5rem;

        .detail-row {
          display: flex;
          margin-bottom: 0.75rem;
          align-items: flex-start;

          .detail-label {
            min-width: 120px;
            font-weight: 600;
            color: var(--alexandria-text);
            font-size: 0.9rem;
          }

          .detail-value {
            color: var(--alexandria-text-secondary);
            flex: 1;
          }
        }
      }

      .user-actions {
        padding: 1rem 1.5rem 1.5rem;
        display: flex;
        gap: 1rem;

        .action-btn {
          flex: 1;
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.3s ease;

          &.edit-btn {
            background: var(--alexandria-accent);
            color: white;

            &:hover {
              background: var(--alexandria-secondary);
            }
          }

          &.delete-btn {
            background: #DC143C;
            color: white;

            &:hover:not(:disabled) {
              background: #B22222;
            }

            &:disabled {
              background: var(--alexandria-text-secondary);
              cursor: not-allowed;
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

    .no-users {
      text-align: center;
      padding: 4rem 2rem;

      .no-users-icon {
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
      max-width: 600px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;

      &.confirm-modal {
        max-width: 400px;
      }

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

        p {
          margin-bottom: 1rem;
          line-height: 1.6;
          color: var(--alexandria-text-secondary);
        }

        .warning-text {
          color: #DC143C;
          font-weight: 500;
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

    .user-form {
      padding: 1.5rem;

      .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        margin-bottom: 1rem;

        @media (max-width: 768px) {
          grid-template-columns: 1fr;
        }
      }

      .form-group {
        margin-bottom: 1rem;

        label {
          display: block;
          font-family: 'Cinzel', serif;
          font-weight: 500;
          color: var(--alexandria-text);
          margin-bottom: 0.5rem;
        }

        input, textarea, select {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid var(--alexandria-secondary);
          border-radius: 6px;
          font-family: 'Lato', sans-serif;
          background: white;
          transition: border-color 0.3s ease;

          &:focus {
            outline: none;
            border-color: var(--alexandria-primary);
          }

          &:disabled {
            background: var(--alexandria-background);
            cursor: not-allowed;
          }
        }

        textarea {
          resize: vertical;
          min-height: 80px;
        }
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 1rem;
        margin-top: 2rem;
      }
    }

    .delete-confirm-btn {
      background: #DC143C !important;

      &:hover {
        background: #B22222 !important;
      }
    }

    @media (max-width: 768px) {
      .users-header {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .users-grid {
        grid-template-columns: 1fr;
      }

      .user-card .user-header {
        flex-direction: column;
        text-align: center;
        gap: 0.5rem;
      }

      .user-actions {
        flex-direction: column;
      }
    }
  `]
})
export class UsersComponent implements OnInit {
  allUsers: User[] = [];
  filteredUsers: User[] = [];
  paginatedUsers: User[] = [];

  searchQuery = '';
  showActiveOnly = true;

  showAddUserModal = false;
  editingUser: User | null = null;
  userToDelete: User | null = null;

  userForm: UserRequest = {
    email: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    address: '',
  };

  currentPage = 0;
  itemsPerPage = 8;
  totalPages = 0;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadUsers();
  }

  private loadUsers() {
    this.apiService.getUsers().subscribe(users => {
      this.allUsers = users;
      this.filterUsers();
    });
  }

  filterUsers() {
    let filtered = [...this.allUsers];

    // Search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(user =>
        user.firstName.toLowerCase().includes(query) ||
        user.lastName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
      );
    }

    // Active status filter
    if (this.showActiveOnly) {
      filtered = filtered.filter(user => user.active);
    }

    this.filteredUsers = filtered;
    this.totalPages = Math.ceil(this.filteredUsers.length / this.itemsPerPage);
    this.currentPage = 0;
    this.updatePagination();
  }

  private updatePagination() {
    const startIndex = this.currentPage * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedUsers = this.filteredUsers.slice(startIndex, endIndex);
  }

  goToPage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  editUser(user: User) {
    this.editingUser = user;
    this.userForm = {
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber || '',
      address: user.address || '',
    };
  }

  closeModal() {
    this.showAddUserModal = false;
    this.editingUser = null;
    this.resetForm();
  }

  private resetForm() {
    this.userForm = {
      email: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
      address: '',
    };
  }

  isFormValid(): boolean {
    return !!(
      this.userForm.email.trim() &&
      this.userForm.firstName.trim() &&
      this.userForm.lastName.trim()
    );
  }

  saveUser() {
    if (!this.isFormValid()) return;

    if (this.editingUser) {
      this.apiService.updateUser(this.editingUser.id, this.userForm).subscribe({
        next: () => {
          this.loadUsers();
          this.closeModal();
        },
        error: (error) => {
          console.error('Erreur lors de la modification:', error);
          alert('Erreur lors de la modification de l\'utilisateur');
        }
      });
    } else {
      this.apiService.createUser(this.userForm).subscribe({
        next: () => {
          this.loadUsers();
          this.closeModal();
        },
        error: (error) => {
          console.error('Erreur lors de la création:', error);
          alert('Erreur lors de la création de l\'utilisateur');
        }
      });
    }
  }

  deleteUser(user: User) {
    this.userToDelete = user;
  }

  cancelDelete() {
    this.userToDelete = null;
  }

  confirmDelete() {
    if (!this.userToDelete) return;

    this.apiService.deleteUser(this.userToDelete.id).subscribe({
      next: () => {
        this.loadUsers();
        this.cancelDelete();
      },
      error: (error) => {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression de l\'utilisateur');
      }
    });
  }
}
