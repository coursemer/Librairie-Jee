import { Component, OnInit } from '@angular/core';
import { NotificationService, NotificationItem } from '../../services/notification.service';

@Component({
  selector: 'app-notifications-admin',
  templateUrl: './notifications-admin.component.html',
  styleUrls: ['./notifications-admin.component.css']
})
export class NotificationsAdminComponent implements OnInit {

  notifications: NotificationItem[] = [];
  loading = false;
  error?: string;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading = true;
    this.notificationService.getToutesNotifications().subscribe({
      next: res => {
        this.notifications = res;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des notifications.';
        this.loading = false;
      }
    });
  }
}
