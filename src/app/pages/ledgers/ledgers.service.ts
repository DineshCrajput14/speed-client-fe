import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Ledger {
  id: number;
  ledgerName: string;
  parentGroup?: { name: string };
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class LedgersService {
  private baseUrl = `${environment.apiBaseUrl}ledger`;

  ledgerIdNew?: number;

  constructor(private http: HttpClient) {}

  getLedger(ledgerId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/getledgerDeatail`,
      {
      params: {
        companyId: 2,          // or pass dynamically from logged-in user
        ledgerId: ledgerId.toString()
      }
    }

    );
  }

  getLedgerList(params?: any, companyId: number = 2): Observable<any> {
    let query = `companyId=${companyId}`;
    if (params?.ledgerName) query += `&ledgerName=${params.ledgerName}`;
    if (params?.statusId) query += `&statusId=${params.statusId}`;
    if (params?.parentGroupId)
      query += `&parentGroupId=${params.parentGroupId}`;

    return this.http.get<any>(`${this.baseUrl}/getall?${query}`);
  }
  getAll(companyId: number = 2): Observable<any[]> {
    return this.getLedgerList({}, companyId).pipe(
      map((res: any) => res.Ledgers || [])
    );
  }
  getLedgerGroups(companyId: number = 2): Observable<any> {
    return this.http.get(
      `${environment.apiBaseUrl}ledgerGroup/showledgerGroup?companyId=${companyId}`
    );
  }
  getParentGroups(companyId: number = 2): Observable<any> {
    return this.getLedgerGroups(companyId);
  }
  saveLedger(data: any) {
    return this.http.post(`${this.baseUrl}/save`, data);
  }
  updateLedger(data: any) {
    return this.http.put(`${this.baseUrl}/update`, data);
  }
  deleteLedger(ledgerId: number) {
    const body = { companyId: 2, ledgerId };
    return this.http.request('delete', `${this.baseUrl}/delete`, { body });
  }

  getLedgerModes(companyId: number = 2): Observable<any> {
    return this.http.get<any>(
      `${environment.apiBaseUrl}misc/getLedgerMode?companyId=${companyId}`
    );
  }
  getLedgerStatus(companyId: number = 2): Observable<any> {
    return this.http.get<any>(
      `${environment.apiBaseUrl}misc/getLedgerGstStatus?companyId=${companyId}`
    );
  }
  getCities(companyId: number = 2): Observable<any> {
    return this.http.get<any>(
      `${environment.apiBaseUrl}city/getAll?companyId=${companyId}`
    );
  }
}
