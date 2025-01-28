import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoginService } from './login.service';
import { CommonModule } from '@angular/common';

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
  imports: [CommonModule],
  standalone: true
})
export class LoginComponent implements OnInit {
  companies: Company[] = [];
  selectedCompany: number | null = null;

  constructor(private http: HttpClient, private loginService: LoginService) {}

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
}
