import { Component, OnInit } from '@angular/core';
import { LoanService, Emprunt } from '../../services/loan.service';

@Component({
  selector: 'app-mes-emprunts',
  templateUrl: './mes-emprunts.component.html',
  styleUrls: ['./mes-emprunts.component.css']
})
export class MesEmpruntsComponent implements OnInit {

  emprunts: Emprunt[] = [];
  loading = false;
  error?: string;

  constructor(private loanService: LoanService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading = true;
    this.loanService.getMesEmprunts().subscribe({
      next: res => {
        this.emprunts = res;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement de vos emprunts.';
        this.loading = false;
      }
    });
  }

  retourner(emprunt: Emprunt): void {
    this.loanService.retourner(emprunt.id).subscribe({
      next: () => this.charger(),
      error: () => this.error = 'Erreur lors du retour du livre.'
    });
  }
}
