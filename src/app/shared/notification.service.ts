import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private hubConnection?: any;
  private readonly _notifications = new BehaviorSubject<any[]>([]);
  public notifications$ = this._notifications.asObservable();

  private readonly _count = new BehaviorSubject<number>(0);
  public count$ = this._count.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('notif_count');
      const count = Number(stored ?? '0');
      this._count.next(isNaN(count) ? 0 : count);
    }
  }

  async startConnection(token: string): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    const signalR = await import('@microsoft/signalr');

    if (this.hubConnection?.state === signalR.HubConnectionState.Connected ||
      this.hubConnection?.state === signalR.HubConnectionState.Connecting) {
      return; // já conectado ou em processo
    }

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5000/hubs/tasks', {
        accessTokenFactory: () => token
      })
      .withAutomaticReconnect()
      .build();

    try {
      await this.hubConnection.start();
      console.log('Conectado ao SignalR');

      this.hubConnection.on('taskAssigned', (data: any) => {
        const updatedList = [data, ...this._notifications.value];
        this._notifications.next(updatedList);

        const nextCount = this._count.value + 1;
        this._count.next(nextCount);

        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem('notif_count', String(nextCount));
        }
      });
    } catch (err) {
      console.error('❌ Erro ao conectar ao SignalR:', err);
    }
  }

  async stopConnection(): Promise<void> {
    if (this.hubConnection && isPlatformBrowser(this.platformId)) {
      await this.hubConnection.stop();
      console.log('🔌 Conexão SignalR encerrada');
    }
  }

  clearNotifications(): void {
    this._notifications.next([]);
    this._count.next(0);

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('notif_count', '0');
    }
  }
}
