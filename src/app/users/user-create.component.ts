import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Api } from '../shared/api';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';

@Component({
    selector: 'app-user-create',
    standalone: true,
    imports: [FormsModule, NgIf, RouterModule],
    template: `
    <section class="container">
      <h1>Criar Usuário</h1>
      <form class="form" (ngSubmit)="submit()">
        <div class="row">
          <label>amount</label>
          <input [(ngModel)]="amount" name="amount" required />
        </div>

        <div class="row">
          <label>Máscara</label>
          <input [(ngModel)]="mascara" name="mascara" type="mascara" required />
        </div>                

        <div class="actions">
        <button type="submit" [disabled]="loading()">Salvar</button>
        <button type="button" (click)="voltar()">Voltar</button>
        </div>
      </form>

      <p *ngIf="success()" class="ok">✅ Usuário criado com sucesso!</p>
      <p *ngIf="error()" class="err">❌ {{ error() }}</p>
    </section>
  `,
    styles: [`
  .container {
    max-width: 600px;
    margin: 2rem auto;
    padding: 1.5rem;
    background-color: #f9f9f9;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    font-family: Arial, sans-serif;
  }

  h1 {
    text-align: center;
    margin-bottom: 1.5rem;
    color: #333;
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  .row {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .form input,
  .form select {
    padding: 0.5rem;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 1rem;
  }

  .actions {
    margin-top: 1rem;
    display: flex;
    justify-content: flex-end;
  }

  .form button {
    padding: 0.5rem 1rem;
    font-size: 1rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    background-color: #007bff;
    color: white;
    transition: background-color 0.3s ease;
  }

  .form button:hover {
    background-color: #0056b3;
  }

  .form button[disabled] {
    background-color: #6c757d;
    cursor: not-allowed;
    opacity: 0.7;
  }

  .ok {
    color: #28a745;
    margin-top: 1rem;
    text-align: center;
    font-weight: bold;
  }

  .err {
    color: #dc3545;
    margin-top: 1rem;
    text-align: center;
    font-weight: bold;
  }

  .actions {
  margin-top: 1rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.actions button {
  padding: 0.5rem 1rem;
  font-size: 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background-color: #007bff;
  color: white;
  transition: background-color 0.3s ease;
}

.actions button:hover {
  background-color: #0056b3;
}

.actions button[disabled] {
  background-color: #6c757d;
  cursor: not-allowed;
  opacity: 0.7;
}

.actions button[type="button"] {
  background-color: #6c757d;
}

.actions button[type="button"]:hover {
  background-color: #5a6268;
}

`]

})
export class UserCreateComponent {
    private api = inject(Api);
    private router = inject(Router);

    amount = '';
    mascara = '';

    loading = signal(false);
    success = signal(false);
    error = signal<string | null>(null);

    submit() {
        this.error.set(null);
        this.success.set(false);
        this.loading.set(true);

        const n = Number(this.amount);
        const mask = (this.mascara || '').trim();

        if (!Number.isFinite(n) || n <= 0) {
            this.loading.set(false);
            this.error.set('Quantidade inválida');
            return;
        }
        if (!mask) {
            this.loading.set(false);
            this.error.set('Máscara inválida');
            return;
        }

        const payload = { amount: n, userNameMask: mask };        

        this.api.createRandomUsers(payload).subscribe({
            next: () => {
                this.success.set(true);
                this.loading.set(false);
                this.amount = '';
                this.mascara = '';
            },
            error: (err) => {
                this.loading.set(false);
                this.error.set(err?.error?.message || 'Erro ao criar usuário');
            }
        });
    }

    voltar() {
        this.router.navigate(['/home']);
    }

}