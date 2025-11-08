import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface City {
  ledgerCityId?: number;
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
  private apiBaseUrl = environment.apiBaseUrl;
  private companyId: number = 0;

  constructor(private http: HttpClient) {
    
  }

  setCompanyId(companyId: number) {
    this.companyId = companyId;
  }

  getCities(
    companyId: number,
    stateId: number,
    districtId: number
  ): Observable<{ city: City[] }> {
    this.companyId = companyId;
    const url = `${this.apiBaseUrl}city/getLedgerCity?companyId=${this.companyId}&stateId=${stateId}&districtId=${districtId}`;
    return this.http.get<{ city: City[] }>(url);
    
  }

  getCityById(cityId: number): Observable<{ city: City }> {
    const url = `${this.apiBaseUrl}city/getCityById?cityId=${cityId}&companyId=${this.companyId}`;
    return this.http.get<{ city: City }>(url);
  }

  saveCity(payload: City): Observable<any> {
    const url = `${this.apiBaseUrl}city/saveLedgerCity`;
    console.log('payload',payload);
    return this.http.post(url, payload);
  }

  updateCity(payload: City): Observable<any> {
   
    const url = `${this.apiBaseUrl}city/updateLedgerCity`;
    return this.http.put(url, payload);
  }

  deleteCity1(cityId: number): Observable<any> {
    const url = `${this.apiBaseUrl}city/deleteLedgerCity`;
    const requestBody = { companyId: this.companyId,ledgerCityId:cityId };
    console.log ('req',requestBody)
    return this.http.delete(url, { body: requestBody });
  }

  deleteCity(cityId: number): Observable<any> {
  const url = `${this.apiBaseUrl}city/deleteLedgerCity?companyId=${this.companyId}&ledgerCityId=${cityId}`;
 
  return this.http.delete(url);
}



}
