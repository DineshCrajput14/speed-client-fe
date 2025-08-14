import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface DashboardStats {
  revenue: number;
  revenueGrowth: number;
  expenses: number;
  expenseChange: number;
  profit: number;
  profitMargin: number;
  pendingInvoices: number;
  dueSoon: string;
}

export interface TopCustomer {
  name: string;
  email: string;
  amount: number;
}

export interface Transaction {
  date: string;
  reference: string;
  account: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

export interface LineSeries {
  labels: string[];
  data: number[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  // Mocked API — replace with real HTTP calls later

  getStats(): Observable<DashboardStats> {
    return of({
      revenue: 1250000,
      revenueGrowth: 8.2,
      expenses: 534000,
      expenseChange: 3.1,
      profit: 716000,
      profitMargin: 36.5,
      pendingInvoices: 12,
      dueSoon: '5 this week',
    }).pipe(delay(200));
  }

  getTopCustomers(): Observable<TopCustomer[]> {
    return of([
      { name: 'Acme Traders', email: 'billing@acme.com', amount: 245000 },
      { name: 'Prime Retail', email: 'accounts@prime.com', amount: 198500 },
      { name: 'Omega Supply', email: 'ap@omega.com', amount: 154250 },
      { name: 'BlueBird Pvt Ltd', email: 'office@bluebird.in', amount: 120000 },
      { name: 'GreenLeaf Co', email: 'team@greenleaf.co', amount: 108700 },
    ]).pipe(delay(300));
  }

  getRecentTransactions(): Observable<Transaction[]> {
    return of([
      {
        date: '2025-08-10',
        reference: 'INV-10231',
        account: 'Sales',
        amount: 32500,
        status: 'Paid' as 'Paid',
      },
      {
        date: '2025-08-11',
        reference: 'BILL-5520',
        account: 'Office Supplies',
        amount: -7800,
        status: 'Paid' as 'Paid',
      },
      {
        date: '2025-08-12',
        reference: 'INV-10232',
        account: 'Sales',
        amount: 54000,
        status: 'Pending' as 'Pending',
      },
      {
        date: '2025-08-12',
        reference: 'EXP-8832',
        account: 'Logistics',
        amount: -12650,
        status: 'Paid' as 'Paid',
      },
      {
        date: '2025-08-13',
        reference: 'INV-10233',
        account: 'Sales',
        amount: 61000,
        status: 'Overdue' as 'Overdue',
      },
    ]).pipe(delay(250));
  }

  getSalesSeries(): Observable<LineSeries> {
    return of({
      labels: [
        'Sep',
        'Oct',
        'Nov',
        'Dec',
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
      ],
      data: [65, 72, 69, 84, 91, 88, 95, 103, 110, 98, 120, 126].map(
        (v) => v * 1000
      ),
    }).pipe(delay(200));
  }

  getExpenseSeries(): Observable<LineSeries> {
    return of({
      labels: [
        'Sep',
        'Oct',
        'Nov',
        'Dec',
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
      ],
      data: [42, 44, 45, 50, 48, 46, 52, 55, 53, 57, 58, 61].map(
        (v) => v * 1000
      ),
    }).pipe(delay(200));
  }
}
