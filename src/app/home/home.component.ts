// src/app/home/home.component.ts
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationComponent } from '../notification/notification.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, NotificationComponent],
  template: `
   <section class="container">
     <div class="header">
       <app-notification></app-notification>
     </div>

     <h1>Menu principal</h1>
     <div class="grid">
       <a class="card" routerLink="/users/create">👤 Criar Usuário</a>
       <a class="card" routerLink="/tasks/create">📝 Criar Tarefa</a>
     </div>
   </section>
  `,
  styles: [`
    .header {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 1000;
      background: #fff;
      padding: 0.5rem 0.75rem;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
    }
    .header:hover { background: #f0f0f0; }
    .header-icon { font-size: 1.5rem; color: #333; }
    .container { margin-top: 5rem; text-align: center; }
    .grid { display: flex; justify-content: center; gap: 2rem; margin-top: 2rem; }
    .card {
      display: inline-flex; align-items: center; gap: 0.5rem;
      padding: 1rem 2rem; border: 1px solid #ccc; border-radius: 12px;
      text-decoration: none; color: #333; font-weight: 500;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1); transition: box-shadow 0.3s ease;
      background: #fff;
    }
    .card:hover { box-shadow: 0 4px 8px rgba(0,0,0,0.2); background: #f9f9f9; }
  `]
})
export class HomeComponent {}
