import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, AuthResponse, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiUrl;
  currentUser = signal<User | null>(this.loadUser());
  isLoggedIn  = signal<boolean>(!!localStorage.getItem('token'));

  constructor(private http: HttpClient, private router: Router) {}

  register(name: string, email: string, password: string) {
    return this.http.post<ApiResponse<AuthResponse>>(
      `${this.base}/auth/register`, { name, email, password }
    ).pipe(tap(r => r.data && this.persist(r.data)));
  }

  login(email: string, password: string) {
    return this.http.post<ApiResponse<AuthResponse>>(
      `${this.base}/auth/login`, { email, password }
    ).pipe(tap(r => r.data && this.persist(r.data)));
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
    this.router.navigate(['/login']);
  }

  getToken(): string | null { return localStorage.getItem('token'); }

  private persist(data: AuthResponse) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    this.currentUser.set(data.user);
    this.isLoggedIn.set(true);
    this.router.navigate(['/dashboard']);
  }

  private loadUser(): User | null {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  }
}