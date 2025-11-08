import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  Input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';

import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { ToastrModule } from 'ngx-toastr';

import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { CancelService } from '../../../utils/services/cancel.service';
import { GlobalService } from '../../../utils/services/global.service';

import { StatesService, State } from '../../states/states.service';

import { CitiesService } from '../cities.service';
import { District, DistrictsService } from '../../district/district.service';

@Component({
  selector: 'app-cities-editor',
  templateUrl: './cities-editor.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, AppIsLoadingComponent, ToastrModule],
})
export class CitiesEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;
  @Input() companyId!: number;
  @Input() formState!: 'NEW' | 'EDIT';
  @Input() selectedStateId?: number;
  @Input() selectedDistrictId?: number;
  @Input() editCityId?: number;

  states: State[] = [];
  districts: District[] = [];
  city: any = { cityName: '', stateId: undefined, districtId: undefined,cityPin:'' };

  isLoading = false;
  dataChanged = false;
  onClose = new Subject<boolean>();

  constructor(
    public bsModalRef: BsModalRef,
    private statesService: StatesService,
    private districtsService: DistrictsService,
    private citiesService: CitiesService,
    private toastr: ToastrMessage,
    private cancelService: CancelService,
    private errorHandlingService: ErrorHandlingService,
    private globalService: GlobalService
  ) {}

  ngOnInit() {
    if (!this.companyId) {
      this.companyId = this.globalService.getCompanyId() ?? 0;
    }

    this.getStatesAndDistricts();

   // this.editCityId=4;  // here i have send static value
    
    if (this.formState === 'EDIT' && this.editCityId) {
      this.getCity(this.editCityId);
    } else {
      this.city.stateId = this.selectedStateId;
      this.city.districtId = this.selectedDistrictId;
    }
  }



onStateChange(): void {
    this.city.districtId = null;
    this.getDistricts();
  }

  getDistricts(): void {
    if (!this.city.stateId) {
      this.city.districts = [];
      return;
    }

    this.isLoading = true;
    this.districtsService.getDistricts(this.companyId, this.city.stateId).subscribe({
      next: (res) => {
        this.districts = res?.district || [];
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandlingService.errors(err);
      },
    });
  }


  
  getStatesAndDistricts() {
    this.statesService.getStatesList(this.companyId).subscribe({
      next: (res: any) => {
        this.states = res?.states || [];

        if (this.selectedStateId) {
          this.districtsService
            .getDistricts(this.companyId, this.selectedStateId)
            .subscribe({
              next: (res: any) => (this.districts = res?.district || []),
              error: (err: any) => this.errorHandlingService.errors(err),
            });
        }
      },
      error: (err) => this.errorHandlingService.errors(err),
    });
  }

  getCity1(cityId: number) {
    this.isLoading = true;
    this.citiesService.getCityById(cityId).subscribe({
      next: (res: any) => {
        if (res?.city) {
          this.city.cityName = res.city.cityName;
          this.city.stateId = res.city.stateId;
          this.city.districtId = res.city.districtId;
          this.city.cityPin=res.city.cityPin;
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorHandlingService.errors(err);
      },
    });
  }

  
getCity(cityId: number) {
  this.isLoading = true;
  this.citiesService.getCityById(cityId).subscribe({
    next: (res: any) => {
      if (!res?.city) {
        this.isLoading = false;
        return;
      }

      const c = res.city;
      console.log('city',res.city)
      this.city = {
        cityName: c.cityName || c.ledgerCityName,
        stateId: c.stateId,
        districtId: c.districtId,
        cityPin: c.cityPin || c.ledgerCityPin,
      };

      console.log('City loaded:', this.city);

     
      this.statesService.getStatesList(this.companyId).subscribe({
        next: (sres: any) => {
          this.states = sres?.states || [];

          
          setTimeout(() => {
          
            if (this.city.stateId) {
              this.districtsService
                .getDistricts(this.companyId, this.city.stateId)
                .subscribe({
                  next: (dres: any) => {
                    this.districts = dres?.district || [];

                 
                    setTimeout(() => {
                      this.city.stateId = c.stateId;
                      this.city.districtId = c.districtId;
                      console.log('Final City bound:', this.city);
                      this.isLoading = false;
                    }, 50);
                  },
                  error: (err) => {
                    this.isLoading = false;
                    this.errorHandlingService.errors(err);
                  },
                });
            } else {
              this.isLoading = false;
            }
          });
        },
        error: (err) => {
          this.isLoading = false;
          this.errorHandlingService.errors(err);
        },
      });
    },
    error: (err) => {
      this.isLoading = false;
      this.errorHandlingService.errors(err);
    },
  });
}





  save() {
    this.saveCity(true);
  }

  onSaveAndAddMore(form: NgForm) {
    Object.values(form.controls).forEach((c) => c.markAsTouched());
    this.saveCity(false);
  }

  saveCity(closeModal: boolean) {
    this.isLoading = true;
    this.dataChanged = true;
    
    const payload: any = {
      ledgerCityName: this.city.cityName,
      stateId: this.city.stateId,
      districtId: this.city.districtId,
      companyId: this.companyId,
      ledgerCityPin:this.city.cityPin,
      routeId:1,
      ...(this.formState === 'EDIT' && this.editCityId
        ? { ledgerCityId: this.editCityId }
        : {}),
    };
    
    const observable =
      this.formState === 'EDIT' && this.editCityId
        ? this.citiesService.updateCity(payload)
        : this.citiesService.saveCity(payload);

    observable.subscribe({
      next: () => {
        if (closeModal) {
          this.onClose.next(this.dataChanged);
          this.bsModalRef.hide();
          this.toastr.showSuccessMessage(
            this.formState === 'EDIT' ? 'City Updated' : 'City Added'
          );
        } else {
          this.form.resetForm();
          this.city = {
            cityName: '',
            stateId: this.selectedStateId,
            districtId: this.selectedDistrictId,
          };
          this.formState = 'NEW';
          this.isLoading = false;
          this.toastr.showSuccessMessage('City Added');
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandlingService.errors(err);
      },
    });
  }

  @HostListener('document:keydown.escape')
  onKeyEscape() {
    if (document.getElementsByClassName('modal').length < 2) {
      this.cancel();
    }
  }

  cancel() {
    if (this.isLoading) return;

    if (!this.form.dirty || this.dataChanged) {
      this.onClose.next(this.dataChanged);
      this.bsModalRef.hide();
      return;
    }

    if (this.form.dirty) {
      this.cancelService.cancel(this.bsModalRef);
    }
  }
}
