import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Ledger {
  LedgerID: number;
  LedgerName: string;
}

export interface LedgerEntry {
  id: number;
  voucherType: string;
  voucherDate: string;
  voucherNo: string;
  ledgerID?: number; 
}

@Injectable({
  providedIn: 'root',
})
export class LedgersService {
  private baseUrl = 'http://localhost:8800/api/ledger';

  constructor(private http: HttpClient) {}

  getLedgerList(companyID: number = 2): Observable<Ledger[]> {
    return this.http.get<Ledger[]>(
      `${this.baseUrl}/getall?companyID=${companyID}`
    );
  }

  getAll(companyID: number = 2): Observable<LedgerEntry[]> {
    return this.http.get<LedgerEntry[]>(
      `${this.baseUrl}/getall?companyID=${companyID}`
    );
  }

  add(entry: LedgerEntry): Observable<any> {
    return this.http.post(`${this.baseUrl}/save`, entry);
  }
  saveLedger(data: any) {
    return this.http.post('http://localhost:8800/api/ledger/save', data);
  }

  updateLedger(data: any) {
    return this.http.put('http://localhost:8800/api/ledger/update', data);
  }

  delete(ledgerID: number) {
    const body = {
      companyID: 2,     
      ledgerID: ledgerID
    };
  
    return this.http.request('delete', 'http://localhost:8800/api/ledger/delete', {
      body: body
    });
  }
  
  
}
