import { Component, OnInit, ViewChild, Input } from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { AgGridModule } from 'ag-grid-angular';
import { ToastrModule } from 'ngx-toastr';
import { CancelService } from '../../../utils/services/cancel.service';
import { State, StatesService } from '../states.service';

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

  @Input() formState: 'NEW' | 'EDIT' = 'NEW';
  @Input() companyId = 2;
  @Input() countryId = 2;
  @Input() editStateId?: number;

  isLoading = false;
  onClose = new Subject<boolean>();
  dataChanged = false;

  state: Partial<State> = {
    stateName: '',
    stateCode: '',
  };

  constructor(
    public bsModalRef: BsModalRef,
    private statesService: StatesService,
    private toastr: ToastrMessage,
    private cancelService: CancelService,
    private errorHandler: ErrorHandlingService
  ) {}

  ngOnInit(): void {
    if (this.isEditMode && this.editStateId) {
      this.loadStateForEdit(this.editStateId);
    }
  }

  get isEditMode(): boolean {
    return this.formState === 'EDIT';
  }

  loadStateForEdit(stateId: number): void {
    this.isLoading = true;
    this.statesService.getStateById(this.companyId, stateId).subscribe({
      next: (res: any) => {
        if (res?.state) {
          this.state = res.state;
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorHandler.errors(err);
      },
    });
  }

  markTouched(form: NgForm) {
    Object.values(form.controls).forEach((control) => {
      control?.markAsTouched();
    });
  }
  save(): void {
    this.saveState(true);
  }

  saveAndAddMore(): void {
    this.saveState(false);
  }

  saveState(closeModal: boolean = true): void {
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
      ...(this.isEditMode && this.editStateId
        ? { stateId: this.editStateId }
        : {}),
    };

    const observable =
      this.isEditMode && this.editStateId
        ? this.statesService.updateState(payload)
        : this.statesService.saveState(payload);

    observable.subscribe({
      next: () => {
        if (closeModal) {
          this.onClose.next(this.dataChanged);
          this.bsModalRef.hide();

          this.toastr.showSuccessMessage(
            this.isEditMode ? 'State Updated' : 'State Added'
          );
        } else {
          this.formState = 'NEW';
          this.form.resetForm();
          this.state = { stateName: '', stateCode: '' };
          this.toastr.showSuccessMessage('State Added');
          this.isLoading = false;
        }
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorHandler.errors(err);
      },
    });
  }

  cancel(): void {
    if (this.isLoading) return;

    if (!this.form?.dirty || this.dataChanged) {
      this.onClose.next(this.dataChanged);
      this.bsModalRef.hide();
    } else {
      this.cancelService.cancel(this.bsModalRef);
    }
  }
}
