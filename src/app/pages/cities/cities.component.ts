import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { AddCityComponent } from './add-city/add-city.component';
import { FormsModule } from '@angular/forms';
import { GlobalService } from '../../utils/services/global.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cities',
  imports: [CommonModule, AddCityComponent, FormsModule],
  templateUrl: './cities.component.html',
})
export class CitiesComponent implements OnInit {
  cityData: any[] = [];
  companyId: number = 0;
  selectedCity: any = null;
  isEditMode = false;
  showModal: boolean = false;

  constructor(
    private http: HttpClient,
    private globalservice: GlobalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.companyId = Number(this.globalservice.getCompanyId()) || 0;
    if (this.companyId > 0) {
      this.loadcitydata();
    }
  }

  loadcitydata(): void {
    if (this.companyId === 0) return;
    const url = `http://localhost:8800/api/city/getAll?companyId=${this.companyId}`;
    this.http.get<any>(url).subscribe({
      next: (response) => {
        this.cityData = response.cities;
        // response.cities;
      },
      error: (error) => {
        alert('Failed to fetch cities. Please try again.');
      },
    });
  }

  openModal(city: any, editMode: boolean) {
    this.selectedCity = city ? { ...city } : { CityId: null, CityName: '' };
    this.isEditMode = editMode;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  onCityAdded() {
    this.closeModal();
    this.loadcitydata();
  }

  exitComponent() {
    this.router.navigate(['']);
  }

  deleteCity(cityId: number) {
    if (!confirm('Are you sure you want to delete this city?')) {
      return;
    }
    const url = `http://localhost:8800/api/city/Delete`;
    const requestBody = { companyId: this.companyId, cityId: cityId };
    this.http.delete(url, { body: requestBody }).subscribe({
      next: () => {
        alert('City deleted successfully!');
        this.loadcitydata();
      },
      error: () => {
        alert('Failed to delete city. Please try again.');
      },
    });
  }
}
