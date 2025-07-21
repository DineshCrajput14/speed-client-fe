import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root',
})
export class CitiesService {
  private apiBaseUrl = environment.authBaseUrl;
  private companyId: number = 0;

  constructor(private http: HttpClient) {}

  loadCityData(companyId: number): Observable<any> {
    this.companyId = companyId;

    // if (this.companyID === 0) {
    //   return;
    // }

    const url = `${this.apiBaseUrl}/city/getAll?companyId=${this.companyId}`;

    // Optionally, add authorization headers if needed (like for JWT)
    const token = localStorage.getItem('authToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<any>(url, { headers });
  }

  deleteCity(cityId: number): Observable<any> {
    // if (this.companyID === 0) {
    //   return;
    // }

    const url = `${this.apiBaseUrl}/city/Delete`;
    const requestBody = { companyId: this.companyId, cityId: cityId };

    const token = localStorage.getItem('authToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.delete(url, { body: requestBody, headers });
  }
}
