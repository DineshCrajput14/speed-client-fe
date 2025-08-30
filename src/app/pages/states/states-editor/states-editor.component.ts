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
import { StatesService } from '../states.service';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { CancelService } from '../../../utils/services/cancel.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { AgGridModule } from 'ag-grid-angular';
import { CommonModule } from '@angular/common';
import { ToastrModule } from 'ngx-toastr';
import { GlobalService } from '../../../utils/services/global.service'; // 👈 added import

@Component({
  selector: 'app-states-editor',
  templateUrl: './states-editor.component.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AppIsLoadingComponent,
    AgGridModule,
    ToastrModule,
  ],
})
export class StatesEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;
  @Input() companyId!: number;
  @Input() countryId!: number;

  formState: string | undefined;
  state = {
    stateName: '',
    stateCode: '',
  };
  isLoading = false;
  dataChanged = false;
  editStateId: number | undefined;
  onClose = new Subject<boolean>();

  constructor(
    public bsModalRef: BsModalRef,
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
    if (!this.countryId) {
      this.countryId = this.globalService.getCountryId() ?? 0;
    }
    if (this.formState === 'EDIT' && this.editStateId) {
      this.getState(this.editStateId);
    }
  }

  save(): void {
    this.saveState(true);
  }

  saveAndAddMore(): void {
    this.saveState(false);
  }

  onSaveAndAddMore(form: NgForm): void {
    Object.values(form.controls).forEach((control) => control.markAsTouched());

    if (form.valid) {
      this.saveAndAddMore();
    } else {
      this.toastr.showWarningMessage('Please fill all required fields');
    }
  }

  saveState(closeTheModal: boolean): void {
    if (!this.state.stateName || !this.state.stateCode) {
      this.toastr.showWarningMessage('Please fill all required fields');
      return;
    }

    this.isLoading = true;
    this.dataChanged = true;

    const payload: any = {
      stateName: this.state.stateName,
      stateCode: this.state.stateCode,
      companyId: this.companyId,
      countryId: this.countryId,
      ...(this.formState === 'EDIT' && this.editStateId
        ? { stateId: this.editStateId }
        : {}),
    };

    const observable =
      this.formState === 'EDIT' && this.editStateId
        ? this.statesService.updateState(payload)
        : this.statesService.saveState(payload);

    observable.subscribe({
      next: () => {
        if (closeTheModal) {
          this.onClose.next(this.dataChanged);
          this.bsModalRef.hide();
          this.toastr.showSuccessMessage(
            this.formState === 'EDIT' ? 'State Updated' : 'State Added'
          );
        } else {
          this.formState = 'NEW';
          this.form.resetForm();
          this.state = { stateName: '', stateCode: '' };
          this.toastr.showSuccessMessage('State Added');
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandlingService.errors(error);
      },
    });
  }

  getState(stateId: number): void {
    if (!stateId) return;

    this.isLoading = true;
    this.statesService.getStateById(this.companyId, stateId).subscribe({
      next: (res: any) => {
        if (res?.state) {
          this.state.stateName = res.state.stateName;
          this.state.stateCode = res.state.stateCode;
        }
        this.isLoading = false;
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
