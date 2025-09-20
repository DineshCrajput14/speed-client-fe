import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  Input,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { DistrictsService, District } from '../district.service';
import { StatesService, State } from '../../states/states.service';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { CancelService } from '../../../utils/services/cancel.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { CommonModule } from '@angular/common';
import { ToastrModule } from 'ngx-toastr';
import { GlobalService } from '../../../utils/services/global.service';

@Component({
  selector: 'app-district-editor',
  templateUrl: './district-editor.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, AppIsLoadingComponent, ToastrModule],
})
export class DistrictsEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;
  @Input() companyId!: number;

  formState: string | undefined;
  states: State[] = [];
  selectedStateId!: number;
  district: any = {
    districtName: '',
    stateId: undefined,
  };

  isLoading = false;
  dataChanged = false;
  editDistrictId: number | undefined;
  onClose = new Subject<boolean>();

  constructor(
    public bsModalRef: BsModalRef,
    private districtsService: DistrictsService,
    private statesService: StatesService,
    private toastr: ToastrMessage,
    private cancelService: CancelService,
    private errorHandlingService: ErrorHandlingService,
    private globalService: GlobalService
  ) {}

  ngOnInit() {
    if (!this.companyId) {
      this.companyId = this.globalService.getCompanyId() ?? 0;
    }

    this.statesService.getStatesList(this.companyId).subscribe({
      next: (res: any) => {
        this.states = res?.states || [];
        
        if (this.formState === 'NEW' && this.selectedStateId) {
          this.district.stateId = this.selectedStateId;
        }
      },
      error: (error) => this.errorHandlingService.errors(error),
    });

    if (this.formState === 'EDIT' && this.editDistrictId) {
      this.getDistrict(this.editDistrictId);
    }
  }

  getDistrict(districtId: number): void {
    if (!districtId) return;

    this.isLoading = true;
    this.districtsService
      .getDistrictById(this.companyId, districtId)
      .subscribe({
        next: (res: any) => {
          if (res?.district) {
            this.district.districtName = res.district.districtName;
            this.district.stateId = res.district.stateId;
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.isLoading = false;
          this.errorHandlingService.errors(error);
        },
      });
  }
  save(): void {
    this.saveDistrict(true);
  }

  saveAndAddMore(): void {
    this.saveDistrict(false);
  }

  onSaveAndAddMore(form: NgForm): void {
    Object.values(form.controls).forEach((control) => control.markAsTouched());
  }

  saveDistrict(closeTheModal: boolean): void {
    this.isLoading = true;
    this.dataChanged = true;

    const payload: any = {
      districtName: this.district.districtName,
      stateId: this.district.stateId,
      companyId: this.companyId,
      ...(this.formState === 'EDIT' && this.editDistrictId
        ? { districtId: this.editDistrictId }
        : {}),
    };

    const observable =
      this.formState === 'EDIT' && this.editDistrictId
        ? this.districtsService.updateDistrict(payload)
        : this.districtsService.saveDistrict(payload);

    observable.subscribe({
      next: () => {
        if (closeTheModal) {
          this.onClose.next(this.dataChanged);
          this.bsModalRef.hide();
          this.toastr.showSuccessMessage(
            this.formState === 'EDIT' ? 'District Updated' : 'District Added'
          );
        } else {
          this.formState = 'NEW';
          this.form.resetForm();
          this.district = { districtName: '', stateId: undefined };
          this.toastr.showSuccessMessage('District Added');
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandlingService.errors(error);
      },
    });
  }

  @HostListener('document:keydown.escape', ['$event'])
  onKeyEscape(): void {
    if (document.getElementsByClassName('modal').length < 2) {
      this.cancel();
    }
  }

  cancel(): void {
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
