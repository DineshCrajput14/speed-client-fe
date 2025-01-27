import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { LoginService } from './login.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  companies: any 

  constructor(private http: HttpClient, private loginService: LoginService) {}

  ngOnInit() {
    this.getloadCompanies();
  }

  getloadCompanies() {
    this.loginService.getloadCompanies().subscribe(res =>{
        this.companies = res;
        console.log( this.companies)
        });
    
    // const apiUrl = 'http://localhost:8800/LoadCompanies'; // Replace with your API URL
    // this.http.get<any>(apiUrl).subscribe((response: any) => {
    //   console.log(response);
    // });
  }
}
