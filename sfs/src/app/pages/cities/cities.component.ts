import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';

@Component({
  selector: 'app-cities',
  imports: [CommonModule],
  templateUrl: './cities.component.html',
  styleUrl: './cities.component.css'
})
export class CitiesComponent {
  
  cityData: any[] = [];
  companyID: number = 1; // Ensure this value is correct
  ngOnInit(): void {
    this.loadcitydata();
  }
  constructor(private http: HttpClient) { }

  loadcitydata() {
    debugger;
    const url = `/api/city/getAll?companyID=${this.companyID}`;
    
    this.http.get<any>(url).subscribe(
      (response) => {
        this.cityData = response.cities;
      },
      (error) => {
        console.error('Error fetching cities:', error);
        alert('Failed to fetch cities. Please try again.');
      }
    );
  }

}
