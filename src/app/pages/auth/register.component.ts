import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-snap-bg flex items-center justify-center px-4">
      <div class="w-full max-w-sm">
        <div class="text-center mb-10">
          <span class="text-xl font-black tracking-tight">Snap<span class="text-snap-cyan">Link</span></span>
          <p class="text-sm text-slate-500 mt-1">Create your free account</p>
        </div>
        <div class="snap-card p-7">
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="mb-4">
              <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Name</label>
              <input formControlName="name" type="text" placeholder="Inamulhaq Inamdar" class="snap-input"/>
            </div>
            <div class="mb-4">
              <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email</label>
              <input formControlName="email" type="email" placeholder="you@example.com" class="snap-input"/>
            </div>
            <div class="mb-5">
              <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <input formControlName="password" type="password" placeholder="Min 8 characters" class="snap-input"/>
            </div>
            <div *ngIf="error" class="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">{{ error }}</div>
            <button type="submit" [disabled]="loading" class="snap-btn-primary w-full">
              {{ loading ? 'Creating account...' : 'Create account' }}
            </button>
          </form>
        </div>
        <p class="text-center text-sm text-slate-500 mt-5">
          Already have an account?
          <a routerLink="/login" class="text-snap-cyan hover:text-cyan-300 font-medium">Sign in</a>
        </p>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  form: FormGroup;
  loading = false; error = '';

  constructor(private fb: FormBuilder, private auth: AuthService) {
    this.form = this.fb.group({
      name:     ['', [Validators.required, Validators.minLength(2)]],
      email:    ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  submit() {
    if (this.form.invalid) return;
    this.loading = true; this.error = '';
    const { name, email, password } = this.form.value;
    this.auth.register(name, email, password).subscribe({
      error: (e) => { this.error = e.error?.message || 'Registration failed'; this.loading = false; },
    });
  }
}