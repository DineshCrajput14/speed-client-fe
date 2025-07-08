import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../utils/services/auth.service';
import { GlobalService } from '../utils/services/global.service';
import { environment } from '../../environments/environment';


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  imports: [CommonModule, FormsModule],
  standalone: true
})
export class LoginComponent implements OnInit {
  selectedCompany: number | null = null;
  companies: any[] = [];
  selectedCompanyID: string = '';
  password: string = '';
  username: string = '';

  constructor(
    private http: HttpClient,
    public authService: AuthService,
    private globalService: GlobalService
  ) { }

  ngOnInit() {
    this.getloadCompanies();
  }

  getloadCompanies() {
    this.authService.getloadCompanies().subscribe((res: any) => {
      if (res && res.data) {
        this.companies = res.data;
        console.log('Companies:', this.companies);
      }
    });
  }

  onCompanySelect() {
    console.log('Selected Company:', this.selectedCompanyID);
  }

  loginUser(username: string, password: string) {
    const loginData = {
      companyID: this.selectedCompanyID,
      username: this.username,
      password: this.password,
    };  
    console.log("HELLO LOGIN ",`${environment.authBaseUrl}login`)
    // this.http.post(`${environment.authBaseUrl}/login`, loginData).subscribe(
    this.http.post(`http://localhost:8800/auth/login`, loginData).subscribe(
      (response: any) => {
        if (response.token) {
          this.authService.setToken(response.token);
          this.authService.login();
          this.globalService.setCompanyID(Number(this.selectedCompanyID));
        } else {
          alert('Login failed: No token received');
        }
      },
      (error) => {
        console.error('Login Failed', error);
        alert('Invalid credentials or company');
      }
    );
  }
}
