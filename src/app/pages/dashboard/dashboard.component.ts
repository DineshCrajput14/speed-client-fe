import {
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  ElementRef,
  inject,
} from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import {
  DashboardService,
  DashboardStats,
  TopCustomer,
  Transaction,
  LineSeries,
} from './dashboard.service';
import { Subscription } from 'rxjs';

import Chart from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CurrencyPipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  private svc = inject(DashboardService);

  stats: DashboardStats | null = null;
  topCustomers: TopCustomer[] = [];
  recentTransactions: Transaction[] = [];

  @ViewChild('salesChart') salesChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('expenseChart') expenseChartRef!: ElementRef<HTMLCanvasElement>;
  private salesChart?: Chart;
  private expenseChart?: Chart;

  private sub = new Subscription();

  ngOnInit(): void {
    // Load dashboard data (mocked from service for now)
    this.sub.add(this.svc.getStats().subscribe((s) => (this.stats = s)));
    this.sub.add(
      this.svc.getTopCustomers().subscribe((c) => (this.topCustomers = c))
    );
    this.sub.add(
      this.svc
        .getRecentTransactions()
        .subscribe((t) => (this.recentTransactions = t))
    );

    setTimeout(() => this.initCharts(), 0);
  }

  private initCharts() {
    this.sub.add(
      this.svc.getSalesSeries().subscribe((series) => {
        this.salesChart?.destroy();
        this.salesChart = new Chart(this.salesChartRef.nativeElement, {
          type: 'line',
          data: {
            labels: series.labels,
            datasets: [
              {
                label: 'Sales',
                data: series.data,
                fill: true,
                borderWidth: 2,
                tension: 0.35,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false } },
              y: { grid: {} },
            },
          },
        });
      })
    );
    this.sub.add(
      this.svc.getExpenseSeries().subscribe((series) => {
        this.expenseChart?.destroy();
        this.expenseChart = new Chart(this.expenseChartRef.nativeElement, {
          type: 'bar',
          data: {
            labels: series.labels,
            datasets: [
              {
                label: 'Expenses',
                data: series.data,
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false } },
              y: { grid: {} },
            },
          },
        });
      })
    );
  }

  badgeClass(status: Transaction['status']): string {
    switch (status) {
      case 'Paid':
        return 'badge-soft-success';
      case 'Pending':
        return 'badge-soft-warning';
      case 'Overdue':
        return 'badge-soft-danger';
      default:
        return 'badge-soft-secondary';
    }
  }
  ngOnDestroy(): void {
    this.sub.unsubscribe();
    this.salesChart?.destroy();
    this.expenseChart?.destroy();
  }
}
