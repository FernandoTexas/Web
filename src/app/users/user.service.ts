import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Api } from '../shared/api';
import { Observable } from 'rxjs';

const baseUrl = 'http://localhost:5000/api';

export interface CreateUserRequest {
    amount: string;
    mascara: string;
}

export interface CreateUserResponse {
    id: string;
    amount: string;
    mascara: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
    private http = inject(HttpClient);

    createRandomUsers(amount: number, userNameMask: string) {
        return this.http.post<void>(`${baseUrl}/users/createRandom`, { amount, userNameMask });
    }
}
