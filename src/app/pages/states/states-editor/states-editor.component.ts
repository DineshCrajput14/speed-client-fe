import {
  Component,
  OnInit,
  ViewChild,
  Input,
  HostListener,
} from '@angular/core';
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
  @Input() companyId: number = 0;
  @Input() countryId: number = 0;
  @Input() editStateId!: number;

  isLoading = false;
  dataChanged = false;
  onClose = new Subject<boolean>();
  private editLoaded = false;

  state: any = {
    stateName: '',
    stateCode: '',
  };

  constructor(
    public bsModalRef: BsModalRef,
    private stateService: statesService,
    private toastr: ToastrMessage,
    private errorHandler: ErrorHandlingService
  ) {}

  ngOnInit(): void {
    if (this.isEditMode && this.editStateId) {
      this.loadStateForEdit;

      this.editLoaded = false;
    }
  }

  get isEditMode() {
    return this.formState === 'EDIT';
  }

  markTouched(form: NgForm) {
    Object.values(form.controls).forEach((control) => control?.markAsTouched());
  }

  private loadStateForEdit(stateId: number) {
    this.isLoading = true;

    this.stateService.getStatesList(stateId).subscribe({
      next: (res: any) => {
        console.log('res', res);
        const e = res.states?.[0];
        if (e) {
          this.state = {
            stateName: e.stateName,
            stateCode: e.stateCode,
          };
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorHandler.errors(err);
      },
    });
  }

  scrollToFirstInvalidInputControl() {
    const invalidControl: HTMLElement = document.querySelector(
      'form .ng-invalid'
    ) as HTMLElement;
    if (invalidControl) invalidControl.scrollIntoView({ behavior: 'smooth' });
  }

  saveState(closeModal: boolean = true) {
    if (!this.form.valid) {
      this.scrollToFirstInvalidInputControl();
      return;
    }

    this.isLoading = true;

    const payload = {
      ...this.state,
      companyId: this.companyId,
      countryId: this.state.countryId,
      
      
    };

    const request = this.isEditMode
      ? this.stateService.updateState(payload)
      : this.stateService.saveState(payload);

    request.subscribe({
      next: () => {
        this.isLoading = false;
        this.toastr.showSuccessMessage(
          this.isEditMode ? 'state Updated' : 'state Saved'
        );
        this.onClose.next(true);
        if (closeModal) this.bsModalRef.hide();
        if (!closeModal) this.form.resetForm();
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
  saveAndAddMore() {
    this.saveState(false);
  }
}
