import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, OnInit, Output,input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormBuilder,FormGroup,Validators } from '@angular/forms';
@Component({
  selector: 'app-add-city',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-city.component.html',
  styleUrl: './add-city.component.css'
})
export class AddCityComponent implements OnInit{
  @Output() cityAdded = new EventEmitter<void>(); // Notify parent component

  companyID: number = 1;
  cityName: string = '';
  isEditMode = false;

  cityForm: FormGroup;

  constructor(private http: HttpClient, private fb: FormBuilder) {
    this.cityForm= this.fb.group({
      companyID:[1,Validators.required],
      cityName:['',Validators.required],
    });

  }

  ngOnInit(): void {
    if (this.isEditMode && this.cityName) {
      this.cityForm.patchValue({ cityName: this.cityName });
    }
  }
     
  onSubmit1()
  {
    if (this.cityForm.invalid) {
      return;
    }
    const cityData = this.cityForm.value;
    if (this.isEditMode) {

    } else {
      
    }

  }

  onSubmit() { 
    if (!this.companyID || !this.cityName.trim()) {
      alert('Company ID and City Name are required.');
      return;
    }

    const url = 'http://localhost:8800/api/city/save';

    this.http.post(url, { companyID: this.companyID, cityName: this.cityName }).subscribe({
      next: () => {
        alert('City added successfully!');
        this.cityName = ''; // Reset input field
        this.cityAdded.emit(); // Emit event to parent component
      },
      error: (err) => {
        console.error('Error adding city:', err);
        alert('Failed to add city. Please try again.');
      }
    });
  }
}
