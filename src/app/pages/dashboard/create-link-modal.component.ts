import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Link } from '../../core/models';
import { LinkService } from '../../core/services/link.service';

@Component({
  selector: 'app-create-link-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(6,9,16,.8);backdrop-filter:blur(4px)">
      <div class="w-full max-w-md snap-card" style="animation:slideUp .2s ease">
        <div class="flex items-center justify-between px-6 py-5 border-b border-snap-border">
          <h2 class="font-bold text-base">Shorten a URL</h2>
          <button
            (click)="closed.emit()"
            aria-label="Close modal"
            class="w-7 h-7 rounded-lg text-slate-500 hover:bg-snap-card hover:text-slate-300 flex items-center justify-center transition-colors text-lg">
            x
          </button>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Long URL *
            </label>
            <input
              formControlName="originalUrl"
              type="url"
              placeholder="https://your-very-long-url.com/path?query=value"
              class="snap-input"/>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Title <span class="text-slate-600 normal-case font-normal">(optional)</span>
            </label>
            <input formControlName="title" type="text" placeholder="My awesome link" class="snap-input"/>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Custom alias
              </label>
              <div class="flex items-center">
                <span class="px-3 py-3 bg-snap-bg border border-r-0 border-snap-border rounded-l-xl text-xs text-slate-600 font-mono whitespace-nowrap">
                  snpl.ink/
                </span>
                <input formControlName="alias" type="text" placeholder="my-link" class="snap-input rounded-l-none border-l-0 min-w-0"/>
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Expires
              </label>
              <input formControlName="expiresAt" type="date" class="snap-input"/>
            </div>
          </div>

          <div *ngIf="error" class="px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            {{ error }}
          </div>

          <div class="flex gap-3 pt-1">
            <button type="button" (click)="closed.emit()" class="snap-btn-ghost flex-1">Cancel</button>
            <button type="submit" [disabled]="loading || form.invalid" class="snap-btn-primary flex-1">
              {{ loading ? 'Shortening...' : 'Shorten URL' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    <style>
      @keyframes slideUp {
        from { opacity: 0; transform: translateY(12px); }
        to { opacity: 1; transform: translateY(0); }
      }
    </style>
  `
})
export class CreateLinkModalComponent {
  @Output() created = new EventEmitter<Link>();
  @Output() closed = new EventEmitter<void>();

  form: FormGroup;
  loading = false;
  error = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly linkService: LinkService
  ) {
    this.form = this.fb.group({
      originalUrl: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
      title: [''],
      alias: ['', [Validators.pattern(/^[a-zA-Z0-9-_]*$/)]],
      expiresAt: ['']
    });
  }

  submit() {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = '';

    const value = this.form.value;
    this.linkService.createLink({
      originalUrl: value.originalUrl,
      title: value.title || undefined,
      alias: value.alias || undefined,
      expiresAt: value.expiresAt ? new Date(value.expiresAt).toISOString() : undefined
    }).subscribe({
      next: (link) => this.created.emit(link),
      error: (error) => {
        this.error = error.error?.message || 'Failed';
        this.loading = false;
      }
    });
  }
}
