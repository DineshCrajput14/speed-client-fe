import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../utils/services/auth.service';
import { GlobalService } from '../utils/services/global.service';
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
  companies: any[] = [];
  selectedCompanyId: string = '';
  password: string = '';
  userName: string = '';
  currentYear: number = new Date().getFullYear();

  logoutReason: string = '';
  reasonMessage: string = '';

  constructor(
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

  loginUser() {
    const loginData = {
      companyId: this.selectedCompanyId,
      userName: this.userName,
      password: this.password,
    };

    this.authService.loginUser(loginData).subscribe(
      (response: any) => {
        if (response && response.token) {
          this.authService.handleLoginSuccess(response);
          const selectedCompany = this.companies.find(
            (c) => c.companyId == this.selectedCompanyId
          );

          if (selectedCompany) {
            this.globalService.setCompanyDetails(
              selectedCompany.companyId,
              selectedCompany.countryId
            );
          }

          this.toastrMessage.showSuccessMessage('Login successful!');
          this.router.navigate(['/']);
        } else {
          this.toastrMessage.showErrorMessage(
            'Login failed: No token received'
          );
        }
      },
      () => {
        this.toastrMessage.showErrorMessage('Invalid credentials or company.');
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
