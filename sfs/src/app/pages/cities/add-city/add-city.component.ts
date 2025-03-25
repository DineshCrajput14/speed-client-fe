import { Component, Input, OnInit, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../../utils/services/global.service';

@Component({
  selector: 'app-add-city',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './add-city.component.html',
  styleUrl: './add-city.component.css'
})
export class AddCityComponent implements OnInit, OnChanges {

  @Input() city: any = { CityID: null, CityName: '' };
  @Input() isEditMode: boolean = false;
  @Output() cityAdded = new EventEmitter<void>();

  cityForm: FormGroup;
  companyID: number = 1;


  // constructor(private http: HttpClient, private fb: FormBuilder) {
  //   this.cityForm = this.fb.group({
  //     cityName: ['', Validators.required]
  //   });
  // }

  constructor(private http: HttpClient, private fb: FormBuilder, private globalService: GlobalService) {
    this.cityForm = this.fb.group({
      companyID: [this.companyID, Validators.required],
      cityName: ['', Validators.required],
      cityID: [0, Validators.required],
    });
  }


  ngOnInit() {
    // this.companyID = this.globalService.getCompanyID() || 0;
    this.companyID = Number(this.globalService.getCompanyID()) || 0;
    this.cityForm.patchValue({ companyID: this.companyID });

  } 



  // ngOnChanges(changes: SimpleChanges): void {
  //   if (changes['city'] && this.city) {
  //     console.log("City received in AddCityComponent:", this.city);
  //     this.cityForm.patchValue({
  //        cityName: this.city.CityName || '',
  //        cityID:this.city.cityID || ''
  //     });
  //   }
  // }
  

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['city'] && this.city) {
      console.log("City received in AddCityComponent:", this.city);
      this.cityForm.patchValue({
        cityID: this.city.CityID || null,
        cityName: this.city.CityName || '',
        companyID: this.companyID
      });
    }
  }

  onCancel() { }

  onSubmit() {
    console.log("Form Values:", this.cityForm.value);
    console.log("Form Validity:", this.cityForm.valid);
    console.log("Form Errors:", this.cityForm.errors);
    console.log("City Name Control Errors:", this.cityForm.controls['cityName'].errors);
    console.log("City ID Control Errors:", this.cityForm.controls['cityID'].errors);
    console.log("Company ID Control Errors:", this.cityForm.controls['companyID'].errors);


    // if (this.cityForm.invalid) {
    //   alert('City Name is required.');
    //   return;
    // }

    if (this.cityForm.controls['cityName'].invalid) {
      alert('City Name is required.');
      return;
    }

    const isUpdate = this.cityForm.value.cityID !== null && this.cityForm.value.cityID > 0;
    // this.cityForm.value.cityID; // If cityID exists, it's an update
    const url = isUpdate
      ? 'http://localhost:8800/api/city/update'
      : 'http://localhost:8800/api/city/save';

      // isUpdate=false is reinitalize change it let;


    console.log("Update", isUpdate);

    if (isUpdate == false) {
      const cityData = {
        companyID: this.cityForm.value.companyID,
        cityName: this.cityForm.value.cityName

      };
      this.http.post(url, cityData).subscribe({
        next: () => {
          // alert('City saved successfully!');
          alert(isUpdate ? 'City updated successfully!' : 'City added successfully!');
          this.cityAdded.emit();
        },
        error: (err) => {
          console.error('Error saving city:', err);
          alert('Failed to save city. Please try again.');
        }
      });
    } else {
      const cityData = {
        companyID: this.cityForm.value.companyID,
        CityName: this.cityForm.value.cityName,
        cityID: this.cityForm.value.cityID
      };
      console.log("udddddrl", cityData);
      this.http.put(url, cityData).subscribe({
        next: () => {
          alert(isUpdate ? 'City updated successfully!' : 'City added successfully!');
          this.cityAdded.emit();
        },
        error: (err) => {
          console.error('Error saving city:', err);
          alert('Failed to save city. Please try again.');
        }
      });

    }


  }
}
