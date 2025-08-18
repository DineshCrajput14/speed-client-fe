import { Component, OnInit, ViewChild, Input } from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { statesService } from '../states.service';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { AgGridModule } from 'ag-grid-angular';
import { ToastrModule } from 'ngx-toastr';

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
  @Input() companyId: number = 2;
  @Input() countryId: number = 2;
  @Input() editStateId!: number;

  isLoading = false;
  onClose = new Subject<boolean>();

  state = {
    stateName: '',
    stateCode: '',
  };

  constructor(
    public bsModalRef: BsModalRef,
    private statesService: statesService,
    private toastr: ToastrMessage,
    private errorHandler: ErrorHandlingService
  ) {}

  ngOnInit(): void {
    if (this.isEditMode && this.editStateId) {
      this.loadStateForEdit(this.editStateId);
    }
  }

  get isEditMode() {
    return this.formState === 'EDIT';
  }

  private loadStateForEdit(stateId: number) {
    this.isLoading = true;
    this.statesService.getStateById(this.companyId, stateId).subscribe({
      next: (res: any) => {
        if (res.state) {
          this.state = res.state; // bind response directly
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorHandler.errors(err);
      },
    });
  }

  private scrollToFirstInvalidInputControl() {
    const invalidControl =
      document.querySelector<HTMLElement>('form .ng-invalid');
    invalidControl?.scrollIntoView({ behavior: 'smooth' });
  }

  private saveState(closeModal: boolean = true) {
    if (!this.form.valid) {
      this.scrollToFirstInvalidInputControl();
      return;
    }

    this.isLoading = true;

    const payload = {
      ...this.state,
      companyId: this.companyId,
      countryId: this.countryId,
      ...(this.isEditMode ? { stateId: this.editStateId } : {}),
    };

    const request = this.isEditMode
      ? this.statesService.updateState(payload)
      : this.statesService.saveState(payload);

    request.subscribe({
      next: () => {
        this.isLoading = false;
        this.toastr.showSuccessMessage(
          this.isEditMode ? 'State Updated' : 'State Saved'
        );
        this.onClose.next(true);

        if (closeModal) this.bsModalRef.hide();
        else this.form.resetForm();
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorHandler.errors(err);
      },
    });
  }

  cancel() {
    if (this.isLoading) return;
    this.bsModalRef.hide();
  }

  save() {
    this.saveState(true);
  }
}
