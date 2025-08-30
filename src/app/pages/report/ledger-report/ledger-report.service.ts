import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { GlobalService } from '../../../utils/services/global.service';

@Injectable({
  providedIn: 'root',
})
export class LedgerReportService {
  private baseUrl = `${environment.apiBaseUrl}reports/ledger-report`;

  constructor(private http: HttpClient, private globalService: GlobalService) {}

  private getCompanyId(): number {
    return this.globalService.getCompanyId() ?? 0;
  }

  getLedgerReport(params: {
    companyId?: number;
    ledgerId: number;
    fromDt: string;
    toDt: string;
    start?: number;
    maxrows?: number;
    sort?: string;
    filter?: string;
  }): Observable<any> {
    const companyId = params.companyId ?? this.getCompanyId();
    let httpParams = new HttpParams()
      .set('companyId', companyId.toString())
      .set('ledgerId', params.ledgerId.toString())
      .set('fromDt', params.fromDt)
      .set('toDt', params.toDt)
      .set('start', (params.start ?? 0).toString())
      .set('maxrows', (params.maxrows ?? 0).toString())
      .set('sort', params.sort ?? 'Id')
      .set('filter', params.filter ?? '');

    return this.http.get(this.baseUrl, { params: httpParams });
  }
}
