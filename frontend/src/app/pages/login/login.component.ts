import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginForm: LoginRequest = {
    host: '',
    port: 443,
    user: '',
    password: '',
    rejectUnauthorized: true
  };

  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.authService.login(this.loginForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/chat']);
        } else {
          this.error.set(response.message);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to connect');
        this.isLoading.set(false);
      }
    });
  }
}
