import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-snap-bg flex items-center justify-center px-4">
      <div class="w-full max-w-sm">
        <div class="text-center mb-10">
          <div class="inline-flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-lg bg-snap-cyan/20 border border-snap-cyan/30 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 8a6 6 0 1012 0A6 6 0 002 8z" stroke="#22d3ee" stroke-width="1.5"/>
                <path d="M8 5v3l2 1.5" stroke="#22d3ee" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>
            <span class="text-xl font-black tracking-tight">Snap<span class="text-snap-cyan">Link</span></span>
          </div>
          <p class="text-sm text-slate-500">Sign in to your account</p>
        </div>

        <div class="snap-card p-7">
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="mb-4">
              <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email</label>
              <input formControlName="email" type="email" placeholder="you@example.com" class="snap-input"/>
            </div>
            <div class="mb-5">
              <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <input formControlName="password" type="password" placeholder="********" class="snap-input"/>
            </div>
            <div *ngIf="error" class="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {{ error }}
            </div>
            <button type="submit" [disabled]="loading" class="snap-btn-primary w-full">
              {{ loading ? 'Signing in...' : 'Sign in' }}
            </button>
          </form>
        </div>

        <p class="text-center text-sm text-slate-500 mt-5">
          No account?
          <a routerLink="/register" class="text-snap-cyan hover:text-cyan-300 font-medium">Create one</a>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  error = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  submit() {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = '';

    const { email, password } = this.form.value;
    this.auth.login(email, password).subscribe({
      error: (error) => {
        this.error = error.error?.message || 'Login failed';
        this.loading = false;
      }
    });
  }
}
