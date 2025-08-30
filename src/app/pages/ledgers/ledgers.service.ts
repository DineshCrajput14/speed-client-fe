import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GlobalService } from '../../utils/services/global.service';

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

  constructor(private http: HttpClient, private globalService: GlobalService) {}

  private getCompanyId(): number {
    return this.globalService.getCompanyId() ?? 0;
  }

  getLedger(ledgerId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/getledgerDeatail`, {
      params: {
        companyId: this.getCompanyId().toString(),
        ledgerId: ledgerId.toString(),
      },
    });
  }

  getLedgerList(params?: any, companyId?: number): Observable<any> {
    companyId = companyId ?? this.getCompanyId();
    let query = `companyId=${companyId}`;
    if (params?.ledgerName) query += `&ledgerName=${params.ledgerName}`;
    if (params?.statusId) query += `&statusId=${params.statusId}`;
    if (params?.parentGroupId)
      query += `&parentGroupId=${params.parentGroupId}`;
    return this.http.get<any>(`${this.baseUrl}/getall?${query}`);
  }

  getAll(companyId?: number): Observable<any[]> {
    return this.getLedgerList({}, companyId).pipe(
      map((res: any) => res.Ledgers || [])
    );
  }

  getLedgerGroups(companyId?: number): Observable<any> {
    companyId = companyId ?? this.getCompanyId();
    return this.http.get(
      `${environment.apiBaseUrl}ledgerGroup/showledgerGroup?companyId=${companyId}`
    );
  }

  getParentGroups(companyId?: number): Observable<any> {
    return this.getLedgerGroups(companyId);
  }

  saveLedger(data: any) {
    return this.http.post(`${this.baseUrl}/save`, {
      ...data,
      companyId: this.getCompanyId(),
    });
  }

  updateLedger(data: any) {
    return this.http.put(`${this.baseUrl}/update`, {
      ...data,
      companyId: this.getCompanyId(),
    });
  }

  deleteLedger(data: { companyId?: number; ledgerId: number }) {
    data.companyId = data.companyId ?? this.getCompanyId();
    return this.http.request('delete', `${this.baseUrl}/delete`, {
      body: data,
    });
  }

  getLedgerModes(companyId?: number): Observable<any> {
    companyId = companyId ?? this.getCompanyId();
    return this.http.get<any>(
      `${environment.apiBaseUrl}misc/getLedgerMode?companyId=${companyId}`
    );
  }

  getLedgerStatus(companyId?: number): Observable<any> {
    companyId = companyId ?? this.getCompanyId();
    return this.http.get<any>(
      `${environment.apiBaseUrl}misc/getLedgerGstStatus?companyId=${companyId}`
    );
  }

  getCities(companyId?: number): Observable<any> {
    companyId = companyId ?? this.getCompanyId();
    return this.http.get<any>(
      `${environment.apiBaseUrl}city/getAll?companyId=${companyId}`
    );
  }
}
