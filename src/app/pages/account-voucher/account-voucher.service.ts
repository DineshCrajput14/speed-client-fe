import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AccountVoucherService {
  constructor(private http: HttpClient) {}

  getVoucherTypes(companyId: number = 2): Observable<any> {
    return this.http.get(
      `${environment.apiBaseUrl}misc/getVoucherType?companyId=${companyId}`
    );
  }
  getAllVouchers(params: {
    companyId?: number;
    voucherTypeId?: number;
    fromDate?: string;
    toDate?: string;
    voucherNumber?: string;
  }): Observable<any> {
    let httpParams = new HttpParams().set(
      'companyId',
      params.companyId?.toString() || '2'
    );
    if (params.voucherTypeId)
      httpParams = httpParams.set(
        'voucherTypeId',
        params.voucherTypeId.toString()
      );
    if (params.fromDate)
      httpParams = httpParams.set('fromDate', params.fromDate);
    if (params.toDate) httpParams = httpParams.set('toDate', params.toDate);
    if (params.voucherNumber)
      httpParams = httpParams.set('voucherNumber', params.voucherNumber);

    return this.http.get(`${environment.apiBaseUrl}vouchers/getAll`, {
      params: httpParams,
    });
  }

  saveVoucher(payload: any): Observable<any> {
    return this.http.post(`${environment.apiBaseUrl}vouchers/save`, payload);
  }

  getVoucherById(voucherId: number, companyId: number = 2): Observable<any> {
    return this.http.get(
      `${environment.apiBaseUrl}vouchers/get?voucherId=${voucherId}&companyId=${companyId}`
    );
  }
  deleteVoucher(voucherId: number, companyId: number = 2): Observable<any> {
    return this.http.delete(
      `${environment.apiBaseUrl}vouchers/delete?voucherId=${voucherId}&companyId=${companyId}`
    );
  }
  getVoucherSeries(companyId: number, voucherTypeId: number): Observable<any> {
    const params = new HttpParams()
      .set('companyId', companyId.toString())
      .set('voucherTypeId', voucherTypeId.toString());

    return this.http.get(
      `${environment.apiBaseUrl}voucherSeries/getVoucherSeries`,
      { params }
    );
  }
  getVoucherDetails(companyId: number, voucherId: number): Observable<any> {
    return this.http.get(
      `${environment.apiBaseUrl}vouchers/getVoucherDetails?companyId=${companyId}&voucherId=${voucherId}`
    );
  }
}
