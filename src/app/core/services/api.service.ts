import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Exchange, Match, Review, Skill, User, UserSkill } from '../../shared/models/models';
import { apiUrl } from './api-url';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private readonly api = apiUrl;

  users(skill?: string): Observable<User[]> {
    return this.http.get<User[]>(skill ? `${this.api}/users/search?skill=${encodeURIComponent(skill)}` : `${this.api}/users`);
  }
  user(id: number): Observable<User> { return this.http.get<User>(`${this.api}/users/${id}`); }
  updateProfile(data: Partial<User>): Observable<User> { return this.http.put<User>(`${this.api}/users/me`, data); }
  deleteAccount(): Observable<void> { return this.http.delete<void>(`${this.api}/users/me`); }

  skills(): Observable<Skill[]> { return this.http.get<Skill[]>(`${this.api}/skills`); }
  categories(): Observable<string[]> { return this.http.get<string[]>(`${this.api}/skills/categories`); }
  mySkills(): Observable<UserSkill[]> { return this.http.get<UserSkill[]>(`${this.api}/users/me/skills`); }
  addSkill(data: { skillId: number; type: 'OFFER' | 'WANT'; level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'; description?: string }): Observable<UserSkill> {
    return this.http.post<UserSkill>(`${this.api}/users/me/skills`, data);
  }
  deleteSkill(id: number): Observable<void> { return this.http.delete<void>(`${this.api}/users/me/skills/${id}`); }

  matches(skill?: string): Observable<Match[]> {
    return this.http.get<Match[]>(skill ? `${this.api}/matches?skill=${encodeURIComponent(skill)}` : `${this.api}/matches`);
  }

  exchanges(): Observable<Exchange[]> { return this.http.get<Exchange[]>(`${this.api}/exchanges`); }
  sentExchanges(): Observable<Exchange[]> { return this.http.get<Exchange[]>(`${this.api}/exchanges/sent`); }
  receivedExchanges(): Observable<Exchange[]> { return this.http.get<Exchange[]>(`${this.api}/exchanges/received`); }
  exchange(id: number): Observable<Exchange> { return this.http.get<Exchange>(`${this.api}/exchanges/${id}`); }
  createExchange(data: { receiverId: number; offeredSkillId: number; requestedSkillId: number; message?: string }): Observable<Exchange> {
    return this.http.post<Exchange>(`${this.api}/exchanges`, data);
  }
  acceptExchange(id: number): Observable<Exchange> { return this.http.patch<Exchange>(`${this.api}/exchanges/${id}/accept`, {}); }
  rejectExchange(id: number): Observable<Exchange> { return this.http.patch<Exchange>(`${this.api}/exchanges/${id}/reject`, {}); }
  completeExchange(id: number): Observable<Exchange> { return this.http.patch<Exchange>(`${this.api}/exchanges/${id}/complete`, {}); }
  cancelExchange(id: number): Observable<Exchange> { return this.http.patch<Exchange>(`${this.api}/exchanges/${id}/cancel`, {}); }

  reviews(userId: number): Observable<Review[]> { return this.http.get<Review[]>(`${this.api}/users/${userId}/reviews`); }
  createReview(data: { exchangeId: number; reviewedUserId: number; rating: number; comment?: string }): Observable<Review> {
    return this.http.post<Review>(`${this.api}/reviews`, data);
  }
}
