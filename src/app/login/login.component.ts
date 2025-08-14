import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../utils/services/auth.service';
import { GlobalService } from '../utils/services/global.service';
import { environment } from '../../environments/environment';
import { ToastrMessage } from '../utils/services/toastrmessage.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [CommonModule, FormsModule],
  standalone: true,
})
export class LoginComponent implements OnInit {
  selectedCompany: number | null = null;
  companies: any[] = [];
  selectedCompanyId: string = '';
  password: string = '';
  userName: string = '';
  currentYear: number = new Date().getFullYear();

  logoutReason: string = '';
  reasonMessage: string = '';

  constructor(
    private http: HttpClient,
    public authService: AuthService,
    private toastrMessage: ToastrMessage,
    private globalService: GlobalService,
    private router: Router
  ) {}

  ngOnInit() {
    this.getloadCompanies();

    const reason = localStorage.getItem('logoutReason');
    if (reason) {
      this.showLogoutReasonMessage(reason);
      localStorage.removeItem('logoutReason');
    }
  }

  getloadCompanies() {
    this.authService.getloadCompanies().subscribe((res: any) => {
      if (res && res.data) {
        this.companies = res.data;
      }
    });
  }

  onCompanySelect() {
    console.log('Selected Company:', this.selectedCompanyId);
  }

  loginUser(username: string, password: string) {
    const loginData = {
      companyId: this.selectedCompanyId,
      userName: this.userName,
      password: this.password,
    };

    this.http.post(`http://localhost:8800/auth/login`, loginData).subscribe(
      (response: any) => {
        if (response.token) {
          this.authService.setToken(response.token);
          this.authService.login();
          this.globalService.setCompanyId(Number(this.selectedCompanyId));

          this.toastrMessage.showSuccessMessage('Login successful!');
          this.router.navigate(['/']);
        } else {
          this.toastrMessage.showErrorMessage(
            'Login failed: No token received'
          );
        }
      },
      (error) => {
        console.error('Login Failed', error);
        this.toastrMessage.showErrorMessage('Invalid credentials or company');
      }
    );
  }

  showLogoutReasonMessage(reason: string) {
    this.logoutReason = reason;

    if (reason === 'timeout') {
      this.reasonMessage =
        'To protect your data, application has logged out. Please login again.';
    } else if (reason === 'sessionExpired') {
      this.reasonMessage = 'Session expired. Please login again.';
    } else if (reason === 'logout') {
      this.reasonMessage = 'Logged Out Successfully.';
    }

    if (this.reasonMessage) {
      reason === 'logout'
        ? this.toastrMessage.showSuccessMessage(this.reasonMessage)
        : this.toastrMessage.showWarning(this.reasonMessage);
    }
  }
}
