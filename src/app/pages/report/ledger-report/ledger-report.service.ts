import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LedgerReportService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getLedgerReport(params: {
    companyId: number;
    ledgerId: number;
    fromDt: string;
    toDt: string;
    start?: number;
    maxrows?: number;
    sort?: string;
    filter?: string;
  }): Observable<any> {
    const query = new URLSearchParams({
      companyId: params.companyId.toString(),
      ledgerId: params.ledgerId.toString(),
      fromDt: params.fromDt,
      toDt: params.toDt,
      start: (params.start ?? 0).toString(),
      maxrows: (params.maxrows ?? 0).toString(),
      sort: params.sort ?? 'Id',
      filter: params.filter ?? '',
    }).toString();

    return this.http.get(`${this.baseUrl}reports/ledger-report?${query}`);
  }
}
