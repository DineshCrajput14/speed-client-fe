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
})
export class AddCityComponent implements OnInit, OnChanges {

  @Input() city: any = { CityId: null, CityName: '' };
  @Input() isEditMode: boolean = false;
  @Output() cityAdded = new EventEmitter<void>();

  cityForm: FormGroup;
  companyId: number = 1;

  constructor(private http: HttpClient, private fb: FormBuilder, private globalService: GlobalService) {
    this.cityForm = this.fb.group({
      companyId: [this.companyId, Validators.required],
      cityName: ['', Validators.required],
      cityID: [0, Validators.required],
    });
  }

  ngOnInit() {
    // this.companyID = this.globalService.getCompanyID() || 0;
    this.companyId= Number(this.globalService.getCompanyId()) || 0;
    this.cityForm.patchValue({ companyId: this.companyId});

  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['city'] && this.city) {
      this.cityForm.patchValue({
        cityId: this.city.CityID || null,
        cityName: this.city.CityName || '',
        companyId: this.companyId
      });
    }
  }

  onCancel() { }

  onSubmit() {
    console.log("Form Values:", this.cityForm.value);
    console.log("Form Validity:", this.cityForm.valid);
    console.log("Form Errors:", this.cityForm.errors);
    console.log("City Name Control Errors:", this.cityForm.controls['cityName'].errors);
    console.log("City Id Control Errors:", this.cityForm.controls['cityId'].errors);
    console.log("Company Id Control Errors:", this.cityForm.controls['companyId'].errors);


    if (this.cityForm.controls['cityName'].invalid) {
      alert('City Name is required.');
      return;
    }

    const isUpdate = this.cityForm.value.cityId !== null && this.cityForm.value.cityId > 0;
    const url = isUpdate
      ? 'http://localhost:8800/api/city/update'
      : 'http://localhost:8800/api/city/save';

    if (isUpdate == false) {
      const cityData = {
        companyId: this.cityForm.value.companyId,
        cityName: this.cityForm.value.cityName

      };
      this.http.post(url, cityData).subscribe({
        next: () => {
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
        companyId: this.cityForm.value.companyId,
        CityName: this.cityForm.value.cityName,
        cityId: this.cityForm.value.cityId
      };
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
