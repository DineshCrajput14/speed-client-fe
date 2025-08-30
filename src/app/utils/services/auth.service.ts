import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private isAuthenticated = false;
  private apiUrl = 'http://localhost:8800/api/companies';

  constructor(private http: HttpClient,  private router: Router
    
  ) {}

  login() {
    this.isAuthenticated = true;
  }

logout(reason: string = 'logout') {
  this.isAuthenticated = false;   
  localStorage.setItem('logoutReason', reason);
  this.clearToken();
  this.router.navigate(['/login']);
}

clearToken() {
  localStorage.removeItem('token');
}

  isLoggedIn(): boolean {
    return this.isAuthenticated || this.getToken() !== null;
  }

  setToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getloadCompanies(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  loginUser(loginData: any): Observable<any> {
    return this.http.post(`${environment.authBaseUrl}/login`, loginData);
  }
}
