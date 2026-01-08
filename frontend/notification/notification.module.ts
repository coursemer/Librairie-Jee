import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { MesNotificationsComponent } from './pages/mes-notifications/mes-notifications.component';
import { NotificationsAdminComponent } from './pages/notifications-admin/notifications-admin.component';

const routes: Routes = [
  { path: '', component: MesNotificationsComponent },
  { path: 'admin', component: NotificationsAdminComponent }
];

@NgModule({
  declarations: [
    MesNotificationsComponent,
    NotificationsAdminComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ]
})
export class NotificationModule {}
