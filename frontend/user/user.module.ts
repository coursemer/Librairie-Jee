import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { ListeUtilisateursComponent } from './pages/liste-utilisateurs/liste-utilisateurs.component';
import { FormUtilisateurComponent } from './pages/form-utilisateur/form-utilisateur.component';

const routes: Routes = [
  { path: '', component: ListeUtilisateursComponent },
  { path: 'nouveau', component: FormUtilisateurComponent },
  { path: ':id', component: FormUtilisateurComponent }
];

@NgModule({
  declarations: [
    ListeUtilisateursComponent,
    FormUtilisateurComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]
})
export class UserModule {}
