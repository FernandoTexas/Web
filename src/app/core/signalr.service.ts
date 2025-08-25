// src/app/core/signalr.service.ts
import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private hub?: signalR.HubConnection;

  // eventos recebidos
  readonly taskAssigned$ = new BehaviorSubject<any | null>(null);
  // status de conexão (opcional, útil para UI)
  readonly connected$ = new BehaviorSubject<boolean>(false);

  async start(getToken: () => string | null, url: string): Promise<void> {
    // se já está conectado, não faz nada
    if (this.hub?.state === signalR.HubConnectionState.Connected) return;

    // se existe uma conexão anterior, garante que está parada
    if (this.hub && this.hub.state !== signalR.HubConnectionState.Disconnected) {
      await this.hub.stop().catch(() => {});
    }

    this.hub = new signalR.HubConnectionBuilder()
      .withUrl(url, { accessTokenFactory: () => getToken() ?? '' })
      .withAutomaticReconnect()
      .build();

    // handlers
    this.hub.on('taskAssigned', (evt) => {
      console.log('taskAssigned recebido:', evt);
      this.taskAssigned$.next(evt);
    });

    this.hub.onreconnected(() => this.connected$.next(true));
    this.hub.onreconnecting(() => this.connected$.next(false));
    this.hub.onclose(() => this.connected$.next(false));

    try {
      await this.hub.start();
      this.connected$.next(true);
    } catch (err) {
      console.error('SignalR start error', err);
      this.connected$.next(false);
    }
  }

  async stop(): Promise<void> {
    if (!this.hub) return;
    try { await this.hub.stop(); } finally { this.connected$.next(false); }
  }

  state() {
    return this.hub?.state;
  }

  // alias opcional para manter chamadas existentes
  connect(getToken: () => string | null, url: string) {
    return this.start(getToken, url);
  }
}
