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
export class statesService {
  private baseUrl = `${environment.apiBaseUrl}misc`;

  saveState(data: any) {
    return this.http.put(`${this.baseUrl}/saveStates`, data);
  }
  updateState(data: any) {
    console.log("save",data);
    return this.http.put(`${this.baseUrl}/saveStates`, data);
  }

  constructor(private http: HttpClient) {}
  getStatesList(companyId: number = 2, countryId: number = 2): Observable<any> {
    let query = `companyId=${companyId}&countryId=${countryId}`;
    return this.http.get<any>(`${this.baseUrl}/getStates?${query}`);
  }

  getAll(companyId: number = 2, countryId: number = 2): Observable<any[]> {
    return this.getStatesList(companyId, countryId).pipe(
      map((res: any) => res.states || [])
    );
  }

getStateById(companyId: number, stateId: number): Observable<any> {
  return this.http.get<any>(`${this.baseUrl}/getStateById`, {
    params: { companyId, stateId }
  });
}



  }
