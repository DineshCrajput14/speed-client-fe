import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Ledger {
  LedgerId: number;
  LedgerName: string;
}

export interface LedgerEntry {
  Id: number;
  voucherType: string;
  voucherDate: string;
  voucherNo: string;
  ledgerId?: number;
}

interface LedgerPayload {
  companyId: number;
  ledgerName: string;
  printName: string;
  ledgerStatusId: any;
  gstno: string;
  address: string;
  city: string;
  mode: number;
  openingAmt: number;
  enabled: number;
  ledgerId?: number;
  parentId?: number;
}
@Injectable({
  providedIn: 'root',
})
export class LedgersService {
  private baseUrl = 'http://localhost:8800/api/ledger';

  constructor(private http: HttpClient) {}

  getLedgerList(companyId: number = 2): Observable<Ledger[]> {
    return this.http.get<Ledger[]>(
      `${this.baseUrl}/getall?companyId=${companyId}`
    );
  }

  getAll(companyId: number = 2): Observable<LedgerEntry[]> {
    return this.http.get<LedgerEntry[]>(
      `${this.baseUrl}/getall?companyId=${companyId}`
    );
  }

  saveLedger(data: any) {
    return this.http.post(`${this.baseUrl}/save`, data);
  }

  updateLedger(data: any) {
    return this.http.put(`${this.baseUrl}/update`, data);
  }

  delete(ledgerId: number) {
    const body = {
      companyId: 2,
      ledgerId: ledgerId,
    };
    return this.http.request('delete', `${this.baseUrl}/delete`, { body });
  }

  getLedgerGroups(companyId: number = 2): Observable<any> {
    return this.http.get<any>(
      `http://localhost:8800/api/ledgerGroup/showledgerGroup?companyId=${companyId}`
    );
  }

  getLedgerModes(companyId: number = 2): Observable<any> {
    return this.http.get<any>(
      `http://localhost:8800/api/misc/getLedgerMode?companyId=${companyId}`
    );
  }

  getLedgerStatus(companyId: number = 2): Observable<any> {
    return this.http.get<any>(
      `http://localhost:8800/api/misc/getLedgerGstStatus?companyID=${companyId}`
    );
  }

  getCities(companyId: number = 2): Observable<any> {
    return this.http.get<any>(
      `http://localhost:8800/api/city/getAll?companyId=${companyId}`
    );
  }
}
