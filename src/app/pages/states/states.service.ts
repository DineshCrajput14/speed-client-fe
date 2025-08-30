import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GlobalService } from '../../utils/services/global.service';  

export interface State {
  stateId: number;
  stateName: string;
  stateCode: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class StatesService {
  private baseUrl = `${environment.apiBaseUrl}misc`;

  constructor(
    private http: HttpClient,
    private globalService: GlobalService 
  ) {}

  saveState(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/saveState`, payload);
  }

  updateState(payload: any): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/updateState/${payload.stateId}`,
      payload
    );
  }

  deleteState(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/states/${id}`);
  }
  getStatesList(
    companyId: number = this.globalService.getCompanyId() ?? 0,
    countryId: number = this.globalService.getCountryId() ?? 0
  ): Observable<any> {
    const query = `companyId=${companyId}&countryId=${countryId}`;
    return this.http.get<any>(`${this.baseUrl}/getStates?${query}`);
  }

  getStateById(
    companyId: number = this.globalService.getCompanyId() ?? 0,
    stateId: number
  ): Observable<State> {
    return this.http.get<State>(`${this.baseUrl}/getStateById`, {
      params: { companyId: companyId.toString(), stateId: stateId.toString() },
    });
  }
}
