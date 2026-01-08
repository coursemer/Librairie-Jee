import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { RechercheLivresComponent } from './pages/recherche-livres/recherche-livres.component';
import { LivreDetailComponent } from './pages/livre-detail/livre-detail.component';
import { LivresExpiresComponent } from './pages/livres-expires/livres-expires.component';

const routes: Routes = [
  { path: 'recherche', component: RechercheLivresComponent },
  { path: 'expires', component: LivresExpiresComponent },
  { path: ':id', component: LivreDetailComponent }
];

@NgModule({
  declarations: [
    RechercheLivresComponent,
    LivreDetailComponent,
    LivresExpiresComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]
})
export class LivresModule {}
