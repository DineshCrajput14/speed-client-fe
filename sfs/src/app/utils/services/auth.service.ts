import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private isAuthenticated = false;
  logout() {
    this.isAuthenticated = false;
  }

  login() {
    this.isAuthenticated = true;
  }


  isLoggedIn(): boolean {
    return this.isAuthenticated;
  }
  
  private apiUrl = 'http://localhost:8800/api/Companies';

  constructor(private http: HttpClient) { }

  getloadCompanies() {
    return this.http.get(this.apiUrl);
  }

   
  // validateUser(loginData: any): Observable<any> {
  //   return this.http.post(`${this.apiUrl}/ValidateUser`, loginData);
  // }


  // isAuthenticated() {
  //   throw new Error('Method not implemented.');
  // }

}
