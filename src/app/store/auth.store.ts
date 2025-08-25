import { signal, computed, Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private storage: Storage | null =
    typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;

  private _token = signal<string | null>(this.storage?.getItem('token') ?? null);

  readonly token = computed(() => this._token());
  readonly isAuth = computed(() => !!this._token());
  readonly userId = computed(() => {
    const t = this._token(); if (!t) return null;
    try { const p = jwtDecode<any>(t); return p['nameid'] ?? p['sub'] ?? null; } catch { return null; }
  });

  setToken(t: string | null) {
    // remove espaços/linhas acidentais
    const clean = t?.trim() ?? null;
    this._token.set(clean);
    if (this.storage) {
      if (clean) this.storage.setItem('token', clean);
      else this.storage.removeItem('token');
    }
  }
}
