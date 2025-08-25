// src/main.server.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering } from '@angular/platform-server';
import { provideRouter, Routes } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { jwtInterceptor } from './app/core/jwt.interceptor';
import { AppShell } from './app/app.shell';
import { LoginPage } from './app/features/auth/login.page';
import { TasksPage } from './app/features/tasks/tasks.page';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginPage },
  { path: 'tasks', component: TasksPage },
];

export default function bootstrap() {
  return bootstrapApplication(AppShell, {
    providers: [
      provideServerRendering(),
      provideRouter(routes),
      provideHttpClient(withInterceptors([jwtInterceptor])),
    ],
  });
}
