import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { MesEmpruntsComponent } from './pages/mes-emprunts/mes-emprunts.component';
import { EmpruntsAdminComponent } from './pages/emprunts-admin/emprunts-admin.component';

const routes: Routes = [
  { path: '', component: MesEmpruntsComponent },
  { path: 'admin', component: EmpruntsAdminComponent }
];

@NgModule({
  declarations: [
    MesEmpruntsComponent,
    EmpruntsAdminComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]
})
export class LoanModule {}
