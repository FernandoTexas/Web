import { Component, OnInit, inject, signal, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { Api } from '../../shared/api';
import { TaskItem, TaskStatus, TaskCreate, TaskEditItem } from '../../shared/models';
import { SignalRService } from '../../core/signalr.service';
import { DatePipe } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthStore } from '../../store/auth.store';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, DatePipe, RouterModule],
  template: `
    <section class="task-container">
      <h1>Tarefas</h1>      
      <form class="task-form" (submit)="submit($event)">
        <input [(ngModel)]="title" name="title" placeholder="Título" required />
        <textarea [(ngModel)]="description" name="description" placeholder="Descrição"></textarea>
        <input [(ngModel)]="dueDate" name="dueDate" type="date" />

        <select [(ngModel)]="status" name="status">
          <option [value]="TaskStatus.Pending">Pendente</option>
          <option [value]="TaskStatus.InProgress">Em progresso</option>
          <option [value]="TaskStatus.Completed">Concluída</option>
        </select>    

        <div class="actions">
          <button type="submit">{{ editingId ? 'Atualizar' : 'Criar' }}</button>
          <button type="button" *ngIf="editingId" (click)="cancelEdit()">Cancelar</button>
          <button type="button" (click)="voltar()">Voltar</button>
        </div>
      </form>
      <p *ngIf="success()" class="ok">✅ Tarefa salva com sucesso!</p>
      <p *ngIf="error()" class="err">❌ {{ error() }}</p>
      <ul class="task-list">
        <li *ngFor="let t of tasks()">
          <strong>{{ t.title }}</strong> — {{ getStatusLabel(t.status) }}<br />
          <small *ngIf="t.description">{{ t.description }}</small><br />
          <em *ngIf="t.dueDate">Prazo: {{ t.dueDate | date:'dd-MM-yyyy' }}</em><br />
          <button (click)="edit(t)">Editar</button>
          <button (click)="remove(t.id)">Excluir</button>
        </li>
      </ul>
    </section>
  `,
  styles: [`
  .task-container {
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

  .task-form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-bottom: 2rem;
  }

  .task-form input,
  .task-form textarea,
  .task-form select {
    padding: 0.5rem;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 1rem;
  }

  .task-form button {
    padding: 0.5rem 1rem;
    font-size: 1rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    background-color: #007bff;
    color: white;
    transition: background-color 0.3s ease;
  }

  .task-form button[type="button"] {
    background-color: #6c757d;
  }

  .task-form button:hover {
    background-color: #0056b3;
  }

  .task-form button[type="button"]:hover {
    background-color: #5a6268;
  }

  .task-list {
    list-style: none;
    padding: 0;
  }

  .task-list li {
    background-color: #fff;
    padding: 1rem;
    margin-bottom: 1rem;
    border-radius: 6px;
    box-shadow: 0 1px 4px rgba(0,0,0,0.1);
  }

  .task-list strong {
    font-size: 1.1rem;
    color: #333;
  }

  .task-list small {
    display: block;
    margin-top: 0.25rem;
    color: #666;
  }

  .task-list em {
    display: block;
    margin-top: 0.25rem;
    color: #888;
  }

  .task-list button {
    margin-top: 0.5rem;
    margin-right: 0.5rem;
    padding: 0.4rem 0.8rem;
    font-size: 0.9rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    background-color: #28a745;
    color: white;
  }

  .task-list button:last-child {
    background-color: #dc3545;
  }

  .back-button {
  margin-bottom: 1rem;
  padding: 0.5rem 1rem;
  font-size: 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background-color: #6c757d;
  color: white;
  transition: background-color 0.3s ease;
}

.back-button:hover {
  background-color: #5a6268;
}


  .task-list button:hover {
    opacity: 0.9;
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

.actions button[type="button"] {
  background-color: #6c757d;
}

.actions button[type="button"]:hover {
  background-color: #5a6268;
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


`]
})
export class TasksPage implements OnInit {
  private api = inject(Api);
  private realtime = inject(SignalRService);
  private router = inject(Router);
  private auth = inject(AuthStore);
  private platformId = inject(PLATFORM_ID);

  tasks = signal<TaskItem[]>([]);
  loading = signal(false);
  success = signal(false);
  error = signal<string | null>(null);

  title = '';
  description = '';
  dueDate = '';
  status: TaskStatus = TaskStatus.Pending;
  editingId: string | null = null;
  selectedUserId: string = '';
  TaskStatus = TaskStatus;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.load();
      this.realtime.connect(() => this.auth.token(), 'http://localhost:5000/hubs/tasks');
    }
  }

  load() {
    this.api.listTasks().subscribe(x => this.tasks.set(x));
  }

  submit(e: Event) {
    e.preventDefault();
    this.error.set(null);
    this.success.set(false);
    this.loading.set(true);

    const title = this.title.trim();
    const status = Number(this.status);
    const dueDate = this.dueDate?.trim();

    if (!title) {
      this.loading.set(false);
      this.error.set('Título é obrigatório');
      return;
    }

    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      this.loading.set(false);
      this.error.set('Data inválida. Use o formato correto.');
      return;
    }

    const payload: TaskCreate | TaskEditItem = {
      title,
      description: this.description.trim(),
      status,
      dueDate
    };

    const request = this.editingId
      ? this.api.updateTask(this.editingId, payload as TaskEditItem)
      : this.api.createTask(payload as TaskCreate);

    request.subscribe({
      next: () => {
        this.success.set(true);
        this.loading.set(false);
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Erro ao salvar tarefa');
      }
    });
  }

  edit(task: TaskItem) {
    this.editingId = task.id;
    this.title = task.title;
    this.description = task.description ?? '';
    this.dueDate = task.dueDate?.split('T')[0] ?? '';
    this.status = Number(task.status);
  }

  cancelEdit() {
    this.resetForm();
  }

  remove(id: string) {
    this.api.deleteTask(id).subscribe(() => this.load());
  }

  resetForm() {
    this.editingId = null;
    this.title = '';
    this.description = '';
    this.dueDate = '';
    this.status = TaskStatus.Pending;
    this.selectedUserId = '';
  }

  getStatusLabel(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.Pending: return 'Pendente';
      case TaskStatus.InProgress: return 'Em progresso';
      case TaskStatus.Completed: return 'Concluída';
      default: return 'Desconhecido';
    }
  }

  voltar() {
    this.router.navigate(['/home']);
  }
}
