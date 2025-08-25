import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TaskCreate, TaskItem, TaskEditItem } from '../shared/models';

const baseUrl = 'http://localhost:5000/api';

export interface CreateRandomUsersRequest {
  amount: number;
  userNameMask: string;
}

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);

  login(data: { userName: string; password: string }) {
    return this.http.post<{ token: string; userId: string; userName: string }>(
      `${baseUrl}/auth/login`, data
    );
  }

  listTasks(): Observable<TaskItem[]> {
    return this.http.get<TaskItem[]>(`${baseUrl}/tasks`);
  }

  createTask(body: TaskCreate): Observable<any> {
    return this.http.post(`${baseUrl}/tasks`, body);
  }

  updateTask(id: string, body: TaskEditItem): Observable<any> {
    return this.http.put(`${baseUrl}/tasks/${id}`, body);
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${baseUrl}/tasks/${id}`);
  }

  createRandomUsers(payload: CreateRandomUsersRequest): Observable<void> {
    return this.http.post<void>(`${baseUrl}/users/createRandom`, payload);
  }
  
}
