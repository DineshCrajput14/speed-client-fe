import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  logout() {
    throw new Error('Method not implemented.');
  }
  isAuthenticated() {
    throw new Error('Method not implemented.');
  }
  private apiUrl = 'http://localhost:8800/LoadCompanies';

  constructor(private http: HttpClient) {}

  getloadCompanies() {
    return this.http.get(this.apiUrl);
  }

  // validateUser(loginData: any): Observable<any> {
  //   return this.http.post(`${this.apiUrl}/ValidateUser`, loginData);
  // }
}
