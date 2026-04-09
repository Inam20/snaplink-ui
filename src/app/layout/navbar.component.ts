import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <nav class="sticky top-0 z-50 bg-snap-surface/90 backdrop-blur-md border-b border-snap-border">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">

        <a routerLink="/dashboard" class="flex items-center gap-2 group">
          <div class="w-7 h-7 rounded-lg bg-snap-cyan/15 border border-snap-cyan/25
            flex items-center justify-center group-hover:bg-snap-cyan/25 transition-colors">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="#22d3ee" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="font-black text-base tracking-tight">Snap<span class="text-snap-cyan">Link</span></span>
        </a>

        <div class="flex items-center gap-3">
          <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full
            bg-snap-card border border-snap-border">
            <div class="w-5 h-5 rounded-full bg-snap-cyan/20 flex items-center justify-center
              text-[10px] font-bold text-snap-cyan">
              {{ auth.currentUser()?.name?.charAt(0)?.toUpperCase() }}
            </div>
            <span class="text-xs text-slate-400">{{ auth.currentUser()?.name }}</span>
          </div>
          <button (click)="auth.logout()"
            class="text-xs text-slate-500 hover:text-rose-400 transition-colors px-2 py-1">
            Sign out
          </button>
        </div>
      </div>
    </nav>
  `,
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}
}