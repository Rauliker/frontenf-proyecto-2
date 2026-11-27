import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, User } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  readonly apiUrl = 'http://localhost:8080/api/v1';

  register(data: { username: string; email: string; password: string; firstName?: string; lastName?: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, data).pipe(tap(res => this.saveSession(res)));
  }

  login(data: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, data).pipe(tap(res => this.saveSession(res)));
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem('skillswap_token');
      sessionStorage.removeItem('skillswap_user');
    }
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    return isPlatformBrowser(this.platformId) ? sessionStorage.getItem('skillswap_token') : null;
  }

  getStoredUser(): User | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    const value = sessionStorage.getItem('skillswap_user');
    return value ? JSON.parse(value) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/auth/me`);
  }

  private saveSession(response: AuthResponse): void {
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.setItem('skillswap_token', response.token);
      sessionStorage.setItem('skillswap_user', JSON.stringify(response.user));
    }
  }
}
