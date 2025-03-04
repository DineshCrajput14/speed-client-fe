import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { AddCityComponent } from './add-city/add-city.component';
declare var bootstrap: any;
@Component({
  selector: 'app-cities',
  imports: [CommonModule, AddCityComponent],
  templateUrl: './cities.component.html',
  styleUrl: './cities.component.css'
})
export class CitiesComponent implements OnInit {
  showAddCityForm = false; // Flag to control Add City form
  cityData: any[] = [];
  companyID: number = 1;
  modal: any;
  selectedCity: any = null;
  isEditMode = false;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadcitydata();
    this.modal = new bootstrap.Modal(document.getElementById('abc'));
  }

  loadcitydata() {
    const url = `http://localhost:8800/api/city/getAll?companyID=${this.companyID}`;
    this.http.get<any>(url).subscribe({
      next: (response) => {
        this.cityData = response.cities;
      },
      error: (error) => {
        console.error('Error fetching cities:', error);
        alert('Failed to fetch cities. Please try again.');
      }
    });
  }

  // city :any, editMode:boolean
  openModal(city :any, editMode:boolean) {
    // this.isEditMode=editMode;
    this.modal.show();
  }


  toggleAddCityForm() {
    this.showAddCityForm = !this.showAddCityForm;
  }

  onCityAdded() {
    this.showAddCityForm = false; // Hide form after adding city
    this.modal.hide(); //  Close the modal
    this.loadcitydata(); // Refresh city list
  }

  editCity(city: any) {
    this.selectedCity = city; // Pass city data to form
    this.showAddCityForm = true;
  }



}
