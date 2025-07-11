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

interface LedgerPayload {
  companyID: number;
  ledgerName: string;
  printName: string;
  ledgerStatusID: any;
  gstno: string;
  address: string;
  city: string;
  mode: number;
  openingAmt: number;
  enabled: number;
  ledgerID?: number;
  parentID?: number;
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

  saveLedger(data: any) {
    return this.http.post(`${this.baseUrl}/save`, data);
  }

  updateLedger(data: any) {
    return this.http.put(`${this.baseUrl}/update`, data);
  }

  delete(ledgerID: number) {
    const body = {
      companyID: 2,
      ledgerID: ledgerID,
    };
    return this.http.request('delete', `${this.baseUrl}/delete`, { body });
  }

  getLedgerGroups(companyID: number = 2): Observable<any> {
    return this.http.get<any>(
      `http://localhost:8800/api/ledgerGroup/showledgerGroup?companyID=${companyID}`
    );
  }

  getLedgerModes(companyID: number = 2): Observable<any> {
    return this.http.get<any>(
      `http://localhost:8800/api/misc/getLedgerMode?companyID=${companyID}`
    );
  }

  getLedgerStatus(companyID: number = 2): Observable<any> {
    return this.http.get<any>(
      `http://localhost:8800/api/misc/getLedgerGstStatus?companyID=${companyID}`
    );
  }

  getCities(companyID: number = 2): Observable<any> {
    return this.http.get<any>(
      `http://localhost:8800/api/city/getAll?companyID=${companyID}`
    );
  }
}
