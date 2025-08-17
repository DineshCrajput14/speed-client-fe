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
import { LedgersService } from '../ledgers.service';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { AgGridModule } from 'ag-grid-angular';
import { ToastrModule } from 'ngx-toastr';

@Component({
  selector: 'app-ledgers-editor',
  templateUrl: './ledgers-editor.component.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AppIsLoadingComponent,
    AgGridModule,
    ToastrModule,
  ],
})
export class LedgersEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;

  @Input() formState: 'NEW' | 'EDIT' = 'NEW';
  @Input() companyId: number = 0;
  @Input() editLedgerId!: number;

  isLoading = false;
  dataChanged = false;
  onClose = new Subject<boolean>();

  ledger: any = {
    ledgerName: '',
    printName: '',
    parentGroup: null,
    ledgerStatus: 1,
    openingBalance: 0,
    openingBalanceMode: 2,
    city: null,
    contactPerson: '',
    address: '',
    address2: '',
    address3: '',
    state: '',
    district: '',
    phone: '',
    cell: '',
    email: '',
    gstNo: '',
    tranMode: 1,
    tin: '',
    pan: '',
    saccode: '',
    adharCardNo: '',
    ifscCode: '',
    protected: false,
    disabled: false,
    bankAcctNo: '',
    accountBranch: '',
  };

  ledgerGroups: any[] = [];
  ledgerModes: any[] = [];
  ledgerStatusList: any[] = [];
  cities: any[] = [];
  private dropdownsLoaded = 0;
  private editLoaded = false;

  constructor(
    public bsModalRef: BsModalRef,
    private ledgerService: LedgersService,
    private toastr: ToastrMessage,
    private errorHandler: ErrorHandlingService
  ) {}

  
  ngOnInit(): void {
    this.loadDropdowns();
    if (this.isEditMode && this.editLedgerId) {
        this.loadLedgerForEdit  
        
      this.editLoaded = false;
    }
  }

  get isEditMode() {
    return this.formState === 'EDIT';
  }

  private loadDropdowns() {
    this.getLedgerGroups();
    this.getLedgerModes();
    this.getLedgerStatus();
    this.getCities();
  }

  private getLedgerGroups() {
    
    this.ledgerService.getParentGroups().subscribe({
      next: (data: any) => {
        this.ledgerGroups = data.ledgerGroup	 || [];
        if (!this.isEditMode && this.ledgerGroups.length) {
          this.ledger.parentGroup = this.ledgerGroups[0].GroupId;
         
        }
        this.tryPatchEdit();
      },
      error: (err: any) => this.errorHandler.errors(err),
    });
  }

  private getLedgerModes() {
    this.ledgerService.getLedgerModes().subscribe({
      next: (data: any) => {
        this.ledgerModes = data.ledgerMode || [];
        if (!this.isEditMode && this.ledgerModes.length) {
          this.ledger.openingBalanceMode = this.ledgerModes[0].ledgerModeId;
        }
        this.tryPatchEdit();
      },
      error: (err: any) => this.errorHandler.errors(err),
    });
  }

  private getLedgerStatus() {
    this.ledgerService.getLedgerStatus().subscribe({
      next: (data: any) => {
        this.ledgerStatusList = data.ledgerStatus		 || [];
        if (!this.isEditMode && this.ledgerStatusList.length) {
          this.ledger.ledgerStatus = this.ledgerStatusList[0].LedgerStatusId;
        }
        this.tryPatchEdit();
      },
      error: (err: any) => this.errorHandler.errors(err),
    });
  }

  private getCities() {
    this.ledgerService.getCities().subscribe({
      next: (data: any) => {
        this.cities = data.cities || [];
        if (!this.isEditMode && this.cities.length) {
          this.ledger.city = this.cities[0].CityId;
        }
        this.tryPatchEdit();
      },
      error: (err: any) => this.errorHandler.errors(err),
    });
  }

  private tryPatchEdit() {
    this.dropdownsLoaded++;
    if (this.isEditMode && !this.editLoaded && this.dropdownsLoaded >= 4) {
      this.loadLedgerForEdit(this.editLedgerId);
      this.editLoaded = true;
    }
  }

  private loadLedgerForEdit(ledgerId: number) {
    this.isLoading = true;
    
    this.ledgerService.getLedger(ledgerId).subscribe({
      next: (res: any) => {
        console.log ('res',res)
        const e = res.Ledgers?.[0];
        if (e) {
          this.ledger = {
            ledgerName: e.ledgerName,
            printName: e.printName,
            parentGroup: Number(e.parentId),
            ledgerStatus: Number(e.ledgerStatusId),
            openingBalance: e.openingAmt,
            openingBalanceMode: Number(e.ModeId),
            city: e.CityId,
            contactPerson: e.ContactPersonName,
            address: e.address1,
            address2: e.address2,
            address3: e.address3,
            state: e.state,
            district: e.district,
            phone: e.Phone,
            cell: e.Mobile,
            email: e.email,
            gstNo: e.gstno,
            tranMode: Number(e.TransactionModeId),
            tin: e.tin,
            pan: e.pan,
            saccode: e.saccode,
            adharCardNo: e.adharCardNo,
            ifscCode: e.ifscCode,
            protected: e.protected,
            disabled: e.disabled,
            bankAcctNo: e.bankAcctNo,
            accountBranch: e.accountBranch,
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

  save() {
    this.saveLedger(true);
  }

  saveAndAddMore() {
    this.saveLedger(false);
  }

  markTouched(form: NgForm) {
    Object.values(form.controls).forEach((control) => control?.markAsTouched());
  }

  saveLedger(closeModal: boolean = true) {
    if (!this.form.valid) {
      this.scrollToFirstInvalidInputControl();
      return;
    }

    this.isLoading = true;

    const payload = {
      ...this.ledger,
      companyId: this.companyId,
      ledgerStatusId: Number(this.ledger.ledgerStatus),
      openingAmt: Number(this.ledger.openingBalance),
      ModeId: Number(this.ledger.openingBalanceMode),
      parentId: this.ledger.parentGroup,
    };

    const request = this.isEditMode
      ? this.ledgerService.updateLedger(payload)
      : this.ledgerService.saveLedger(payload);

    request.subscribe({
      next: () => {
        this.isLoading = false;
        this.toastr.showSuccessMessage(
          this.isEditMode ? 'Ledger Updated' : 'Ledger Saved'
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

  scrollToFirstInvalidInputControl() {
    const invalidControl: HTMLElement = document.querySelector(
      'form .ng-invalid'
    ) as HTMLElement;
    if (invalidControl) invalidControl.scrollIntoView({ behavior: 'smooth' });
  }

  @HostListener('document:keydown.escape', ['$event'])
  onKeyEscape() {
    this.cancel();
  }
}
