import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResult, User } from './models';
import { storage } from './storage';

const SESSION_KEY = 'session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly session = signal<AuthResult | null>(null);
  private restored: Promise<void> | null = null;

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);
  readonly isLoggedIn = computed(() => this.session() !== null);
  readonly isAdmin = computed(() => this.session()?.user.role === 'admin');

  /** Loads the saved session from the device once; guards wait for it. */
  restore(): Promise<void> {
    this.restored ??= storage.get<AuthResult>(SESSION_KEY).then((s) => {
      this.session.set(s);
      if (s) void this.refreshUser();
    });
    return this.restored;
  }

  async login(username: string, password: string): Promise<User> {
    const res = await firstValueFrom(
      this.http.post<AuthResult>(`${environment.apiUrl}/auth/login`, { username, password }),
    );
    return this.save(res);
  }

  async register(username: string, displayName: string, password: string): Promise<User> {
    const res = await firstValueFrom(
      this.http.post<AuthResult>(`${environment.apiUrl}/auth/register`, {
        username,
        displayName,
        password,
      }),
    );
    return this.save(res);
  }

  /** Picks up changes made on the server (e.g. a new role) without logging in again. */
  private async refreshUser(): Promise<void> {
    try {
      const user = await firstValueFrom(this.http.get<User>(`${environment.apiUrl}/auth/me`));
      const s = this.session();
      if (s) await this.save({ ...s, user });
    } catch {
      // Offline: keep the saved user. An expired token is handled by the interceptor.
    }
  }

  async logout(): Promise<void> {
    this.session.set(null);
    await storage.remove(SESSION_KEY);
    await this.router.navigateByUrl('/login');
  }

  private async save(res: AuthResult): Promise<User> {
    this.session.set(res);
    await storage.set(SESSION_KEY, res);
    return res.user;
  }
}
