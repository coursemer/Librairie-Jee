import { Component, OnInit } from '@angular/core';
import { NotificationService, NotificationItem } from '../../services/notification.service';

@Component({
  selector: 'app-mes-notifications',
  templateUrl: './mes-notifications.component.html',
  styleUrls: ['./mes-notifications.component.css']
})
export class MesNotificationsComponent implements OnInit {

  notifications: NotificationItem[] = [];
  loading = false;
  error?: string;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading = true;
    this.notificationService.getMesNotifications().subscribe({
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

  marquerCommeLue(n: NotificationItem): void {
    this.notificationService.marquerCommeLue(n.id).subscribe({
      next: () => this.charger(),
      error: () => this.error = 'Erreur lors de la mise à jour de la notification.'
    });
  }
}
