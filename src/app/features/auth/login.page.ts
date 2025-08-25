import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, NonNullableFormBuilder } from '@angular/forms';
import { Api } from '../../shared/api';
import { AuthStore } from '../../store/auth.store';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../shared/notification.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  template: `
    <section class="login-container">
      <form [formGroup]="form" (ngSubmit)="submit()" class="login-form">
        <h1>Entrar</h1>
        <input placeholder="Usuário" formControlName="userName" />
        <input placeholder="Senha" type="password" formControlName="password" />
        <button type="submit" [disabled]="form.invalid || loading">
          {{ loading ? 'Entrando...' : 'Entrar' }}
        </button>
        <p *ngIf="error" class="error-message">{{ error }}</p>
      </form>
    </section>
  `,
  styles: [`
    .login-container {
      max-width: 600px;
      margin: 2rem auto;
      padding: 1rem;
      background: #f4f4f4;
      border-radius: 8px;
      font-family: Arial, sans-serif;
    }
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .login-form input {
      padding: 0.5rem;
      border: 1px solid #ccc;
      border-radius: 4px;
    }
    .login-form button {
      padding: 0.5rem;
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .login-form button:hover {
      background-color: #0056b3;
    }
    .error-message {
      color: #c00;
      margin: 0;
    }
  `]
})
export class LoginPage {
  private fb = inject(FormBuilder) as NonNullableFormBuilder;
  private api = inject(Api);
  private auth = inject(AuthStore);
  private router = inject(Router);  
  constructor(private notificationService: NotificationService) {}

  loading = false;
  error: string | null = null;

  form = this.fb.group({
    userName: this.fb.control('admin', { validators: [Validators.required] }),
    password: this.fb.control('VSoft@1', { validators: [Validators.required] }),
  });

  submit() {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    this.error = null;

    this.api.login(this.form.getRawValue()).subscribe({
      next: r => {
        this.auth.setToken(r.token);
        this.notificationService.startConnection(r.token);
        this.router.navigateByUrl('/home');
      },
      error: err => {
        this.error = err?.error?.message ?? 'Falha ao entrar. Verifique usuário ou senha.';
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }
}
