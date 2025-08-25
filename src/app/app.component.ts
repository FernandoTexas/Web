// app.component.ts
import { Component, computed, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthStore } from './store/auth.store';
import { SignalRService } from './core/signalr.service';
import { NotificationService } from './shared/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class AppComponent {
  private auth = inject(AuthStore);
  private signalr = inject(SignalRService);

  
  // função que o SignalRService usará para pegar o token atual
  private getToken = () => this.auth.token();

  // recomendo manter a URL num env.ts
  private hubUrl = 'http://localhost:5000/hubs/tasks';
  private notifier = inject(NotificationService);

  constructor() {
    // efeito reage às mudanças de token (login, refresh, logout)
    effect(async () => {
      const token = this.auth.token();
      // se não há token: pare a conexão (logout)
       if (token) {
        this.notifier.startConnection(token);
      }
      if (!token) {
        await this.signalr.stop();
        return;
      }
      // se há token: (re)inicie a conexão
      await this.signalr.stop(); // garante reset limpo
      this.signalr.start(this.getToken, this.hubUrl);
    });
  }
}
