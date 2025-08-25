// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  // público
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login.page').then(m => m.LoginPage),
  },

  // layout protegido (shell)
  {
    path: '',
    loadComponent: () =>
      import('./app.shell').then(m => m.AppShell),
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./home/home.component').then(m => m.HomeComponent),
      },
      {
        path: 'tasks',
        children: [
          {
            path: 'create',
            loadComponent: () =>
              import('./features/tasks/tasks.page').then(m => m.TasksPage),
          },
        ],
      },
      {
        path: 'users',
        children: [
          {
            path: 'create',
            loadComponent: () =>
              import('./users/user-create.component').then(m => m.UserCreateComponent),
          },
        ],
      },

      { path: '', pathMatch: 'full', redirectTo: 'home' },
    ],
  },

  // fallback
  { path: '**', redirectTo: '' },
];
