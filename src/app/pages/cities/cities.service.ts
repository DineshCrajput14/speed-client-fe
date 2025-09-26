import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface City {
  cityId?: number;
  cityName: string;
  stateId: number;
  districtId: number;
  companyId?: number;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class CitiesService {
  private apiBaseUrl = environment.authBaseUrl;
  private companyId: number = 0;

  constructor(private http: HttpClient) {}

  setCompanyId(companyId: number) {
    this.companyId = companyId;
  }

  getCities(
    companyId: number,
    stateId: number,
    districtId: number
  ): Observable<{ city: City[] }> {
    this.companyId = companyId;
    const url = `${this.apiBaseUrl}/city/getAll?companyId=${this.companyId}&stateId=${stateId}&districtId=${districtId}`;
    return this.http.get<{ city: City[] }>(url);
  }

  getCityById(cityId: number): Observable<{ city: City }> {
    const url = `${this.apiBaseUrl}/city/GetById?cityId=${cityId}&companyId=${this.companyId}`;
    return this.http.get<{ city: City }>(url);
  }

  saveCity(payload: City): Observable<any> {
    payload.companyId = this.companyId;
    const url = `${this.apiBaseUrl}/city/save`;
    return this.http.post(url, payload);
  }

  updateCity(payload: City): Observable<any> {
    payload.companyId = this.companyId;
    const url = `${this.apiBaseUrl}/city/update`;
    return this.http.put(url, payload);
  }

  deleteCity(cityId: number): Observable<any> {
    const url = `${this.apiBaseUrl}/city/Delete`;
    const requestBody = { companyId: this.companyId, cityId };
    return this.http.delete(url, { body: requestBody });
  }
}
