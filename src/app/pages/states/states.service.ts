import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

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

  constructor(private http: HttpClient) {}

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

  getStatesList(companyId: number = 2, countryId: number = 2): Observable<any> {
    const query = `companyId=${companyId}&countryId=${countryId}`;
    return this.http.get<any>(`${this.baseUrl}/getStates?${query}`);
  }

  getStateById(companyId: number, stateId: number): Observable<State> {
    return this.http.get<State>(`${this.baseUrl}/getStateById`, {
      params: { companyId: companyId.toString(), stateId: stateId.toString() },
    });
  }
}
