import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of } from 'rxjs';
import { ApiService } from './api.service';
import { LoginRequest, LoginResponse, User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSignal = signal<User | null>(null);

  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.userSignal() !== null);

  constructor(
    private api: ApiService,
    private router: Router
  ) {
    this.checkSession();
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('/auth/login', request).pipe(
      tap(response => {
        if (response.success && response.username) {
          this.userSignal.set({
            username: response.username,
            host: request.host
          });
        }
      })
    );
  }

  logout(): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('/auth/logout', {}).pipe(
      tap(() => {
        this.userSignal.set(null);
        this.router.navigate(['/login']);
      })
    );
  }

  checkSession(): void {
    this.api.get<LoginResponse>('/auth/check').pipe(
      catchError(() => of({ success: false, message: '', username: null }))
    ).subscribe(response => {
      if (response.success && response.username) {
        this.userSignal.set({
          username: response.username,
          host: ''
        });
      } else {
        this.userSignal.set(null);
      }
    });
  }
}
