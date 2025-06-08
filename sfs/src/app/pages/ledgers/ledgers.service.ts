import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Ledger {
  LedgerID: number;
  LedgerName: string;
}

export interface LedgerEntry {
  id: number;
  voucherType: string;
  voucherDate: string;
  voucherNo: string;
  ledgerId: number;
}

@Injectable({
  providedIn: 'root'
})
export class LedgersService {
  private ledgers: Ledger[] = [
    { LedgerID: 1, LedgerName: 'Cash' },
    { LedgerID: 2, LedgerName: 'Bank' },
    { LedgerID: 3, LedgerName: 'Sales' }
  ];

  private entries: LedgerEntry[] = [
    { id: 1, voucherType: 'Payment', voucherDate: '2024-06-01', voucherNo: 'V001', ledgerId: 1 }
  ];
  private idCounter = 2;

  getLedgerList(): Observable<Ledger[]> {
    return of(this.ledgers);
  }

  getAll(): Observable<LedgerEntry[]> {
    return of(this.entries);
  }

  add(entry: LedgerEntry): Observable<any> {
    entry.id = this.idCounter++;
    this.entries.push({ ...entry });
    return of({ success: true });
  }

  update(entry: LedgerEntry): Observable<any> {
    const idx = this.entries.findIndex(e => e.id === entry.id);
    if (idx > -1) this.entries[idx] = { ...entry };
    return of({ success: true });
  }

  delete(id: number): Observable<any> {
    this.entries = this.entries.filter(e => e.id !== id);
    return of({ success: true });
  }
}
