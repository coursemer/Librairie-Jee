import { Component, OnInit } from '@angular/core';
import { LoanService, Emprunt } from '../../services/loan.service';

@Component({
  selector: 'app-emprunts-admin',
  templateUrl: './emprunts-admin.component.html',
  styleUrls: ['./emprunts-admin.component.css']
})
export class EmpruntsAdminComponent implements OnInit {

  emprunts: Emprunt[] = [];
  loading = false;
  error?: string;

  constructor(private loanService: LoanService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading = true;
    this.loanService.getTousEmprunts().subscribe({
      next: res => {
        this.emprunts = res;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des emprunts.';
        this.loading = false;
      }
    });
  }
}
