import { Component, OnInit } from '@angular/core';
import { DashboardService } from './dashboard.service';
import Chart from 'chart.js/auto';
import { CommonModule, CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  standalone: true,
  imports: [CommonModule, CurrencyPipe],
})
export class DashboardComponent implements OnInit {
  stats: any[] = [];
  topCustomers: any[] = [];
  recentTransactions: any[] = [];

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadTopCustomers();
    this.loadRecentTransactions();
    this.loadIncomeExpenseChart();
  }

  loadStats() {
    this.dashboardService.getStats().subscribe((data) => {
      this.stats = data;
    });
  }

  loadTopCustomers() {
    this.dashboardService.getTopCustomers().subscribe((data) => {
      this.topCustomers = data;
    });
  }

  loadRecentTransactions() {
    this.dashboardService.getRecentTransactions().subscribe((data) => {
      this.recentTransactions = data;
    });
  }

  loadIncomeExpenseChart() {
    this.dashboardService.getIncomeExpenseData().subscribe((data) => {
      const ctx = document.getElementById(
        'incomeExpenseChart'
      ) as HTMLCanvasElement;
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.labels,
          datasets: [
            {
              label: 'Income',
              data: data.income,
              backgroundColor: 'rgba(25, 135, 84, 0.6)',
            },
            {
              label: 'Expenses',
              data: data.expenses,
              backgroundColor: 'rgba(220, 53, 69, 0.6)',
            },
          ],
        },
      });
    });
  }
}
