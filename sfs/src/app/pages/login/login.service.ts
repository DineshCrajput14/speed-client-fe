import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private apiUrl = 'http://localhost:8800/LoadCompanies';

  constructor(private http: HttpClient) {}

  getloadCompanies() {
    return this.http.get(this.apiUrl);
  }
}
