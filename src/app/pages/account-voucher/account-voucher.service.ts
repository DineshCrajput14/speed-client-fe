import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AccountVoucherService {
  constructor(private http: HttpClient) {}

  getVoucherTypes(companyID: number = 2): Observable<any> {
    return this.http.get(
      `${environment.apiBaseUrl}misc/getVoucherType?companyID=${companyID}`
    );
  }

  getAllVouchers(params: {
    companyID?: number;
    voucherTypeID?: number;
    fromDate?: string;
    toDate?: string;
    voucherNumber?: string;
  }): Observable<any> {
    let httpParams = new HttpParams().set(
      'companyID',
      params.companyID?.toString() || '2'
    );
    if (params.voucherTypeID)
      httpParams = httpParams.set(
        'voucherTypeID',
        params.voucherTypeID.toString()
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

  getVoucherById(voucherID: number, companyID: number = 2): Observable<any> {
    return this.http.get(
      `${environment.apiBaseUrl}vouchers/get?voucherID=${voucherID}&companyID=${companyID}`
    );
  }
  deleteVoucher(voucherID: number, companyID: number = 2): Observable<any> {
    return this.http.delete(
      `${environment.apiBaseUrl}vouchers/delete?voucherID=${voucherID}&companyID=${companyID}`
    );
  }
  getVoucherSeries(companyID: number, voucherTypeID: number): Observable<any> {
    const params = new HttpParams()
      .set('companyID', companyID.toString())
      .set('VoucherTypeID', voucherTypeID.toString());

    return this.http.get(
      `${environment.apiBaseUrl}voucherSeries/getvoucherseries`,
      { params }
    );
  }
}
