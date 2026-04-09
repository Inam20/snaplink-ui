import { CommonModule, DatePipe } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnInit, ViewChild, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import * as QRCode from 'qrcode';

import { NavbarComponent } from '../../layout/navbar.component';
import { Link, LinkStats } from '../../core/models';
import { LinkService } from '../../core/services/link.service';

Chart.register(...registerables);

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  providers: [DatePipe],
  template: `
    <app-navbar />

    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <a routerLink="/dashboard" class="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors mb-6">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M9 11L5 7l4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Back to dashboard
      </a>

      <div *ngIf="loading()" class="space-y-4">
        <div class="h-24 rounded-2xl bg-snap-card border border-snap-border animate-pulse"></div>
        <div class="h-64 rounded-2xl bg-snap-card border border-snap-border animate-pulse"></div>
      </div>

      <div *ngIf="!loading() && link()">
        <div class="snap-card p-5 mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <a [href]="link()!.shortUrl" target="_blank" class="font-bold text-snap-cyan font-mono text-sm hover:text-cyan-300 transition-colors">
                {{ link()!.shortUrl }}
              </a>
            </div>
            <p class="text-xs text-slate-500 truncate">{{ link()!.originalUrl }}</p>
          </div>
          <div class="text-center">
            <div class="text-3xl font-black text-snap-cyan">{{ stats()?.totalClicks || 0 }}</div>
            <div class="text-xs text-slate-500">total clicks</div>
          </div>
        </div>

        <div *ngIf="stats()" class="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
          <div class="snap-card p-5 lg:col-span-2">
            <h3 class="text-sm font-semibold text-slate-300 mb-4">Clicks over time</h3>
            <div class="relative h-48"><canvas #lineChart></canvas></div>
          </div>

          <div class="snap-card p-5 flex flex-col items-center justify-center gap-4">
            <h3 class="text-sm font-semibold text-slate-300 self-start">QR code</h3>
            <canvas #qrCanvas class="rounded-xl"></canvas>
            <button (click)="downloadQr()" class="snap-btn-ghost text-xs w-full text-center">
              Download PNG
            </button>
          </div>

          <div class="snap-card p-5">
            <h3 class="text-sm font-semibold text-slate-300 mb-4">Browsers</h3>
            <div class="relative h-36"><canvas #browserChart></canvas></div>
          </div>

          <div class="snap-card p-5">
            <h3 class="text-sm font-semibold text-slate-300 mb-4">Operating systems</h3>
            <div class="relative h-36"><canvas #osChart></canvas></div>
          </div>

          <div class="snap-card p-5">
            <h3 class="text-sm font-semibold text-slate-300 mb-4">Devices</h3>
            <div class="relative h-36"><canvas #deviceChart></canvas></div>
          </div>
        </div>

        <div *ngIf="stats()?.recentClicks?.length" class="snap-card overflow-hidden">
          <div class="px-5 py-4 border-b border-snap-border">
            <h3 class="text-sm font-semibold text-slate-300">Recent clicks</h3>
          </div>
          <div class="divide-y divide-snap-border">
            <div *ngFor="let click of stats()!.recentClicks" class="flex items-center justify-between px-5 py-3 hover:bg-snap-card/50 transition-colors">
              <div class="flex items-center gap-3">
                <div class="flex gap-2 text-xs text-slate-400">
                  <span>{{ click.browser || 'Unknown' }}</span>
                  <span class="text-slate-600">/</span>
                  <span>{{ click.os || 'Unknown' }}</span>
                </div>
                <span *ngIf="click.referer" class="text-[11px] text-slate-600 truncate max-w-32">
                  from {{ click.referer }}
                </span>
              </div>
              <span class="text-[11px] text-slate-600 font-mono flex-shrink-0">
                {{ click.clickedAt | date:'MMM d, h:mm a' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class StatsComponent implements OnInit, AfterViewInit {
  @ViewChild('lineChart') lineRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('browserChart') browserRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('osChart') osRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('deviceChart') deviceRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('qrCanvas') qrRef!: ElementRef<HTMLCanvasElement>;

  link = signal<Link | null>(null);
  stats = signal<LinkStats | null>(null);
  loading = signal(true);
  code = '';

  private viewInitialized = false;
  private lineChart: Chart | null = null;
  private browserChart: Chart | null = null;
  private osChart: Chart | null = null;
  private deviceChart: Chart | null = null;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly linkService: LinkService
  ) {}

  ngOnInit() {
    this.code = this.route.snapshot.paramMap.get('code') ?? '';

    this.linkService.getLink(this.code).subscribe((link) => {
      this.link.set(link);
      this.scheduleVisualRender();
    });

    this.linkService.getStats(this.code).subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.loading.set(false);
        this.scheduleVisualRender();
      },
      error: () => this.loading.set(false)
    });
  }

  ngAfterViewInit() {
    this.viewInitialized = true;
    this.scheduleVisualRender();
  }

  buildCharts() {
    const stats = this.stats();
    if (!stats) return;

    this.destroyCharts();

    this.lineChart = new Chart(this.lineRef.nativeElement, {
      type: 'line',
      data: {
        labels: stats.clicksByDay.map((day) => day.date),
        datasets: [{
          data: stats.clicksByDay.map((day) => day.count),
          borderColor: '#22d3ee',
          backgroundColor: 'rgba(34,211,238,.08)',
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: '#22d3ee',
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#4a5a72', font: { size: 10 } }, grid: { color: '#1e2d45' } },
          y: { ticks: { color: '#4a5a72', font: { size: 10 } }, grid: { color: '#1e2d45' }, beginAtZero: true }
        }
      }
    });

    const doughnutOptions = (labels: string[], data: number[]) => ({
      type: 'doughnut' as const,
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: ['#22d3ee', '#818cf8', '#34d399', '#fbbf24', '#fb7185'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom' as const,
            labels: { color: '#7a8ba8', font: { size: 10 }, boxWidth: 10 }
          }
        }
      }
    });

    this.browserChart = new Chart(
      this.browserRef.nativeElement,
      doughnutOptions(stats.clicksByBrowser.map((item) => item.browser), stats.clicksByBrowser.map((item) => item.count))
    );

    this.osChart = new Chart(
      this.osRef.nativeElement,
      doughnutOptions(stats.clicksByOs.map((item) => item.os), stats.clicksByOs.map((item) => item.count))
    );

    this.deviceChart = new Chart(
      this.deviceRef.nativeElement,
      doughnutOptions(stats.clicksByDevice.map((item) => item.device), stats.clicksByDevice.map((item) => item.count))
    );
  }

  buildQr() {
    const link = this.link();
    if (!this.qrRef || !link) return;

    QRCode.toCanvas(this.qrRef.nativeElement, link.shortUrl, {
      width: 140,
      color: { dark: '#e8edf5', light: '#161b27' },
      errorCorrectionLevel: 'M'
    });
  }

  downloadQr() {
    const canvas = this.qrRef?.nativeElement;
    if (!canvas) return;

    const anchor = document.createElement('a');
    anchor.download = `qr-${this.code}.png`;
    anchor.href = canvas.toDataURL('image/png');
    anchor.click();
  }

  private scheduleVisualRender() {
    setTimeout(() => this.tryRenderVisuals());
  }

  private tryRenderVisuals() {
    if (!this.viewInitialized) return;

    if (this.stats() && this.lineRef && this.browserRef && this.osRef && this.deviceRef) {
      this.buildCharts();
    }

    if (this.link() && this.qrRef) {
      this.buildQr();
    }
  }

  private destroyCharts() {
    this.lineChart?.destroy();
    this.browserChart?.destroy();
    this.osChart?.destroy();
    this.deviceChart?.destroy();
  }
}
