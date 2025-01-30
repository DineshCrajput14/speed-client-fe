import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoginService } from './login.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Company {
  CompanyID: number;
  CompanyName: string;
  PrintName: string;
  Address1: string;
  Address2: string;
  Address3: string;
  City: string;
  State: string;
  StartDate: string;
}

interface ApiResponse {
  msg: string;
  data: Company[];
}

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [CommonModule, FormsModule],
  standalone: true
})
export class LoginComponent implements OnInit {
  selectedCompany: number | null = null;
  companies: any[] = [];
  selectedCompanyID: string = '';
  password: any;
  username: any;

  constructor(private http: HttpClient, private loginService: LoginService) { }

  ngOnInit() {
    this.getloadCompanies();
  }

  getloadCompanies() {
    this.loginService.getloadCompanies().subscribe((res: any) => {
      if (res && res.data) {
        this.companies = res.data;
        console.log(this.companies);
      }
    });
  }

  onCompanySelect() {
    console.log('Selected Company:', this.selectedCompanyID);
  }

  loginUser(username: string, password: string) {
    const loginData = {
      companyID: this.selectedCompanyID,
      username :this.username,
      password:this.password,
    };
    
    this.http.post('http://localhost:8800/ValidateUser', loginData).subscribe(
    
      (response) => {
       
        console.log('Login Successful:with Company', response);
        alert('Login Successful');
      },
      (error) => {
        console.log(loginData)
        console.error('Login Failed', error);
         alert('Invalid credentials or company');
      }
    );
  }

}
