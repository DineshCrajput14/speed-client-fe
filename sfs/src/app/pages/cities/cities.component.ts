import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { AddCityComponent } from './add-city/add-city.component';
import { FormsModule } from '@angular/forms';
declare var bootstrap: any;
@Component({
  selector: 'app-cities',
  imports: [CommonModule, AddCityComponent,FormsModule],
  templateUrl: './cities.component.html',
  styleUrl: './cities.component.css'
})
export class CitiesComponent implements OnInit {
  showAddCityForm = false;
  cityData: any[] = [];
  companyID: number = 1;
  cityid:number=0;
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
    this.selectedCity= city ? { ...city } : { CityID: null, CityName: '' }; 
    this.isEditMode=editMode;
    console.log("City Name " ,this.selectedCity);
    
    this.modal.show();
  }
  // openModal(city: any = null, editMode: boolean = false) {
  //   this.selectedCity = city ? { ...city } : null; 
  //   this.isEditMode = editMode;
  //   console.log("Selected City:", this.selectedCity);
  //   this.modal.show();
  // }
  
  // openModal(city: any = null, editMode: boolean = false) {
  //   this.selectedCity = city ? { ...city } : { CityID: null, CityName: '' }; 
  //   this.isEditMode = editMode;
  //   console.log("Selected City:", this.selectedCity);
  //   this.modal.show();
  // }
  

  toggleAddCityForm() {
    this.showAddCityForm = !this.showAddCityForm;
  }

  onCityAdded() {
    this.showAddCityForm = false; 
    this.modal.hide(); 
    this.loadcitydata(); 
  }

  editCity(city: any) {
    this.selectedCity = city; 
    this.showAddCityForm = true;
  }



}
