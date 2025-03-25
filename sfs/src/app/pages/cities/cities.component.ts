import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { AddCityComponent } from './add-city/add-city.component';
import { FormsModule } from '@angular/forms';
import { GlobalService } from '../../utils/services/global.service';
import { Router } from '@angular/router';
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
  companyID: number = 0;
  cityid:number=0;
  modal: any;
  selectedCity: any = null;
  isEditMode = false;

  constructor(private http: HttpClient, private globalservice : GlobalService,private router: Router) {}

  ngOnInit(): void {
    this.loadcitydata();
    // this.modal = new bootstrap.Modal(document.getElementById('abc'));
    this.companyID= Number(this.globalservice.getCompanyID())|| 0;
    
    console.log("GLOBAL COMPANYID",this.companyID);

    // setTimeout(() => this.loadcitydata(), 100);
    // if (this.companyID == 0) {
    //   return;
    // }
      setTimeout(() => {
      if (this.companyID > 0) {
        this.loadcitydata();
      } else {
        console.warn("Invalid Company ID:", this.companyID);
      }
    }, 500); 
  

  }

   
  loadcitydata(): void {
    if (this.companyID === 0) return; // Prevent API call if companyID is not set

    const url = `http://localhost:8800/api/city/getAll?companyID=${this.companyID}`;
    console.log("ABC",url,this.companyID); 
    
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

  exitComponent() {
    this.router.navigate(['']);  // Redirects to home
  }

  deleteCity(cityID:number)  {

    if (!confirm('Are you sure you want to delete this city?')) {
      return;
    }
    const url = `http://localhost:8800/api/city/Delete`; 
    const requestBody = { companyID: this.companyID, cityID: cityID };
    console.log ("reqbody",requestBody);

    this.http.delete(url,{body:requestBody}).subscribe({
      next:(Response)=>{
        alert('City deleted successfully!');
        this.loadcitydata();
      },
      error: (error)=>      {
        console.error('Error deleting city:', error);
        alert('Failed to delete city. Please try again.');
      }
    })
  }

}
