import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LinkService } from '../core/services/link.service';
import { Link } from '../core/models';

@Component({
  selector: 'app-link-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="snap-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4
      hover:border-snap-border/80 transition-colors group"
      [class.opacity-50]="!link.active">

      <!-- Left: URL info -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 mb-1">
          <a [href]="link.shortUrl" target="_blank"
            class="font-bold text-snap-cyan hover:text-cyan-300 font-mono text-sm transition-colors">
            {{ link.shortUrl.replace('http://localhost:3000/', 'snpl.ink/') }}
          </a>
          <span *ngIf="link.alias"
            class="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400 border border-violet-500/20">
            alias
          </span>
          <span *ngIf="isExpired()"
            class="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/20">
            expired
          </span>
        </div>
        <p class="text-xs text-slate-500 truncate max-w-xs sm:max-w-sm">
          {{ link.originalUrl }}
        </p>
        <div *ngIf="link.title" class="text-xs text-slate-600 mt-0.5">{{ link.title }}</div>
      </div>

      <!-- Middle: click count -->
      <div class="flex items-center gap-1.5 flex-shrink-0">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M6 1v10M1 6h10" stroke="#4a5a72" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <span class="text-sm font-bold text-slate-300">{{ link.clickCount }}</span>
        <span class="text-xs text-slate-600">clicks</span>
      </div>

      <!-- Right: actions -->
      <div class="flex items-center gap-1.5 flex-shrink-0">

        <!-- Copy -->
        <button (click)="copy()"
          class="p-2 rounded-lg text-slate-500 hover:text-snap-cyan hover:bg-snap-cyan/10
            transition-all relative"
          [title]="copied() ? 'Copied!' : 'Copy short URL'">
          <svg *ngIf="!copied()" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <rect x="4" y="4" width="9" height="9" rx="2" stroke="currentColor" stroke-width="1.4"/>
            <path d="M3 10H2a1 1 0 01-1-1V2a1 1 0 011-1h7a1 1 0 011 1v1" stroke="currentColor" stroke-width="1.4"/>
          </svg>
          <svg *ngIf="copied()" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M3 8l3.5 3.5L13 4" stroke="#22d3ee" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <!-- Stats -->
        <a [routerLink]="['/stats', link.code]"
          class="p-2 rounded-lg text-slate-500 hover:text-snap-violet hover:bg-violet-500/10 transition-all"
          title="View analytics">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M2 12V8m4 4V6m4 6V4m4 8V2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </a>

        <!-- Toggle active -->
        <button (click)="toggle()"
          class="p-2 rounded-lg transition-all"
          [class]="link.active
            ? 'text-emerald-500 hover:text-slate-400 hover:bg-snap-card'
            : 'text-slate-600 hover:text-emerald-500 hover:bg-snap-card'"
          [title]="link.active ? 'Deactivate' : 'Activate'">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5"/>
            <path d="M8 5v3l2 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>

        <!-- Delete -->
        <button (click)="remove()"
          class="p-2 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
          title="Delete link">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M5 4V2h6v2M6 7v5m4-5v5M3 4l1 10h8l1-10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  `,
})
export class LinkCardComponent {
  @Input() link!: Link;
  @Output() deleted = new EventEmitter<string>();
  @Output() toggled = new EventEmitter<Link>();

  copied = signal(false);

  constructor(private linkService: LinkService) {}

  copy() {
    navigator.clipboard.writeText(this.link.shortUrl).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    });
  }

  toggle() {
    this.linkService.updateLink(this.link.code, { active: !this.link.active })
      .subscribe(updated => this.toggled.emit(updated));
  }

  remove() {
    if (!confirm('Delete this link?')) return;
    this.linkService.deleteLink(this.link.code)
      .subscribe(() => this.deleted.emit(this.link.code));
  }

  isExpired(): boolean {
    return !!this.link.expiresAt && new Date(this.link.expiresAt) < new Date();
  }
}