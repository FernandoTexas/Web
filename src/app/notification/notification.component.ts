// src/app/notification/notification.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { toSignal } from '@angular/core/rxjs-interop';
import { NotificationService } from '../shared/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatBadgeModule, MatButtonModule],
  template: `
    <div class="notification-wrapper">
      <button mat-icon-button [matBadge]="count()" matBadgeColor="warn">
        <mat-icon>notifications</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .notification-wrapper { display:flex; align-items:center; justify-content:center; }
    button { font-size:24px; color:#333; }
    mat-icon { font-size:24px; }
  `]
})
export class NotificationComponent {
  private store = inject(NotificationService);

  // mantém o uso de count() no template, convertendo o Observable para signal
  count = toSignal(this.store.count$, { initialValue: 0 });
}
