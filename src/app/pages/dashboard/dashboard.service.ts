import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  getStats(): Observable<any[]> {
    return of([
      { title: 'Cash Balance', value: '₹1,20,000', icon: 'fas fa-wallet' },
      { title: 'Receivables', value: '₹45,000', icon: 'fas fa-arrow-down' },
      { title: 'Payables', value: '₹20,000', icon: 'fas fa-arrow-up' },
      { title: 'Total Transactions', value: '560', icon: 'fas fa-exchange-alt' }
    ]);
  }

  getTopCustomers(): Observable<any[]> {
    return of([
      { name: 'ABC Traders', amount: 30000 },
      { name: 'XYZ Pvt Ltd', amount: 22000 },
      { name: 'LMN Enterprises', amount: 18000 }
    ]);
  }

  getRecentTransactions(): Observable<any[]> {
    return of([
      { date: '2025-08-10', description: 'Invoice #1023', type: 'Credit', amount: 15000 },
      { date: '2025-08-09', description: 'Purchase Order #301', type: 'Debit', amount: 8000 },
      { date: '2025-08-07', description: 'Payment from Client', type: 'Credit', amount: 20000 }
    ]);
  }

  getIncomeExpenseData(): Observable<any> {
    return of({
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      income: [30000, 35000, 28000, 40000, 42000, 45000],
      expenses: [15000, 20000, 17000, 25000, 21000, 23000]
    });
  }
}
