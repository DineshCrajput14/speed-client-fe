import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';
import { GlobalService } from './global.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private isAuthenticated = false;
  private apiUrl = `${environment.apiBaseUrl}companies`;
  private baseUrl = environment.apiBaseUrl;

  constructor(
    private http: HttpClient,
    private router: Router,
    private globalService: GlobalService
  ) {}

  loginUser(loginData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}auth/login`, loginData);
  }

  handleLoginSuccess(response: any) {
    this.isAuthenticated = true;
    this.setToken(response.token);

    if (response.companyId && response.countryId) {
      this.globalService.setCompanyDetails(
        response.companyId,
        response.countryId
      );
    }
  }

  logout(reason: string = 'logout') {
    this.isAuthenticated = false;
    localStorage.setItem('logoutReason', reason);
    this.clearToken();
    this.globalService.clearCompanyDetails();
    this.router.navigate(['/login']);
  }

  setToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  clearToken() {
    localStorage.removeItem('token');
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated || this.getToken() !== null;
  }

  getloadCompanies(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  getCompanyById(id: number): Observable<any> {
    return this.http.get(`${environment.apiBaseUrl}companies/${id}`);
  }
}
