import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/services/auth.service';
import { LinkService } from '../../core/services/link.service';
import { NavbarComponent } from '../../layout/navbar.component';
import { Link } from '../../core/models';
import { LinkCardComponent } from '../../shared/link-card.component';
import { CreateLinkModalComponent } from './create-link-modal.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, LinkCardComponent, CreateLinkModalComponent],
  template: `
    <app-navbar />

    <div class="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 class="text-2xl font-black tracking-tight">My Links</h1>
          <p class="text-sm text-slate-500 mt-0.5">
            {{ links().length }} links | {{ totalClicks() }} total clicks
          </p>
        </div>
        <button (click)="showModal = true" class="snap-btn-primary flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          Shorten URL
        </button>
      </div>

      <div class="mb-6">
        <input [(ngModel)]="search" placeholder="Search links..." class="snap-input max-w-sm"/>
      </div>

      <div *ngIf="loading()" class="space-y-3">
        <div *ngFor="let _ of [1, 2, 3]" class="h-24 rounded-2xl bg-snap-card border border-snap-border animate-pulse"></div>
      </div>

      <div *ngIf="!loading() && filteredLinks().length === 0 && !search" class="text-center py-20">
        <div class="w-14 h-14 rounded-2xl bg-snap-cyan/10 border border-snap-cyan/20 flex items-center justify-center mx-auto mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke="#22d3ee" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="#22d3ee" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <p class="text-slate-400 font-medium mb-2">No links yet</p>
        <p class="text-sm text-slate-600 mb-5">Shorten your first URL and start tracking clicks</p>
        <button (click)="showModal = true" class="snap-btn-primary">Create your first link</button>
      </div>

      <div *ngIf="!loading()" class="space-y-3">
        <app-link-card
          *ngFor="let link of filteredLinks(); trackBy: trackById"
          [link]="link"
          (deleted)="onDelete($event)"
          (toggled)="onToggle($event)">
        </app-link-card>
        <div *ngIf="filteredLinks().length === 0 && search" class="text-center py-12 text-slate-500 text-sm">
          No links matching "{{ search }}"
        </div>
      </div>
    </div>

    <app-create-link-modal
      *ngIf="showModal"
      (created)="onCreated($event)"
      (closed)="showModal = false">
    </app-create-link-modal>
  `
})
export class DashboardComponent implements OnInit {
  links = signal<Link[]>([]);
  loading = signal(true);
  showModal = false;
  search = '';

  filteredLinks = computed(() => {
    const q = this.search.toLowerCase();
    return this.links().filter((link) =>
      !q ||
      link.originalUrl.toLowerCase().includes(q) ||
      link.code.toLowerCase().includes(q) ||
      (link.title || '').toLowerCase().includes(q) ||
      (link.alias || '').toLowerCase().includes(q)
    );
  });

  totalClicks = computed(() => this.links().reduce((sum, link) => sum + link.clickCount, 0));

  constructor(
    private readonly linkService: LinkService,
    public readonly auth: AuthService
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.linkService.getLinks().subscribe({
      next: (links) => {
        this.links.set(links);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onCreated(link: Link) {
    this.links.update((links) => [link, ...links]);
    this.showModal = false;
  }

  onDelete(code: string) {
    this.links.update((links) => links.filter((link) => link.code !== code));
  }

  onToggle(updated: Link) {
    this.links.update((links) => links.map((link) => (link.code === updated.code ? updated : link)));
  }

  trackById(_: number, link: Link) {
    return link.id;
  }
}
