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

  onClose = new Subject<boolean>();
  ledgerStatuses: any[] = [];
  ledgerGroups: any[] = [];
  ledgerModes: any[] = [];
  ledgerStatusList: any[] = [];
  cities: any[] = [];
  isLoading: boolean = false;
  dataChanged: boolean = false;
  editLoaded: boolean = false;
  dropdownsLoaded: number = 0;

  ledger: {
    ledgerId?: number;
    ledgerName: string;
    printName: string;
    parentGroup: any;
    ledgerStatus: number;
    openingBalance: number;
    openingBalanceMode: number;
    city: any;
    contactPersonName: string; // fixed naming
    address: string;
    address2: string;
    address3: string;
    state: string;
    district: string;
    phone: string;
    cell: string;
    email: string;
    gstno: string; // fixed naming
    tranMode: number;
    tin: string;
    pan: string;
    bankName: string;
    saccode: string;
    adharCardNo: string;
    ifscCode: string;
    protected: boolean;
    disabled: boolean;
    bankAcctNo: string;
    accountBranch: string;
  } = {
    ledgerName: '',
    printName: '',
    parentGroup: null,
    ledgerStatus: 1,
    openingBalance: 0,
    openingBalanceMode: 2,
    city: null,
    contactPersonName: '',
    address: '',
    address2: '',
    address3: '',
    state: '',
    district: '',
    phone: '',
    cell: '',
    email: '',
    gstno: '',
    tranMode: 1,
    tin: '',
    pan: '',
    bankName: '',
    saccode: '',
    adharCardNo: '',
    ifscCode: '',
    protected: false,
    disabled: false,
    bankAcctNo: '',
    accountBranch: '',
  };

  constructor(
    public bsModalRef: BsModalRef,
    private ledgerService: LedgersService,
    private toastr: ToastrMessage,
    private errorHandlingService: ErrorHandlingService
  ) {}

  ngOnInit(): void {
    this.loadDropdowns();
    if (this.isEditMode && this.editLedgerId) {
      this.loadLedgerForEdit(this.editLedgerId);
      this.editLoaded = false;
    }
  }

  get isEditMode() {
    return this.formState === 'EDIT';
  }

  loadDropdowns() {
    this.getLedgerGroups();
    this.getLedgerModes();
    this.getLedgerStatus();
    this.getCities();
  }

  getLedgerGroups() {
    this.ledgerService.getParentGroups().subscribe({
      next: (data: any) => {
        this.ledgerGroups = data.ledgerGroup || [];

        if (!this.isEditMode) {
          this.ledger.parentGroup = null;
        }

        this.tryPatchEdit();
      },
      error: (err: any) => this.errorHandlingService.errors(err),
    });
  }

  onTouchDisplayName() {
    if (!this.ledger.printName) {
      this.ledger.printName = this.ledger.ledgerName;
    }
  }

  getLedgerModes() {
    this.ledgerService.getLedgerModes().subscribe({
      next: (data: any) => {
        this.ledgerModes = data.ledgerMode || [];
        if (!this.isEditMode && this.ledgerModes.length) {
          this.ledger.openingBalanceMode = this.ledgerModes[0].ledgerModeId;
        }
        this.tryPatchEdit();
      },
      error: (err: any) => this.errorHandlingService.errors(err),
    });
  }

  getLedgerStatus() {
    this.ledgerService.getLedgerStatus(2).subscribe({
      next: (result: any) => {
        this.ledgerStatusList = result.ledgerStatus || [];
        const defaultNA = this.ledgerStatusList.find(
          (s: any) => s.ledgerStatus === 'N/A'
        );
        if (defaultNA) {
          this.ledger.ledgerStatus = defaultNA.ledgerStatusId;
        }
      },
      error: (err: any) => this.errorHandlingService.errors(err),
    });
  }

  getCities() {
    this.ledgerService.getCities().subscribe({
      next: (data: any) => {
        this.cities = data.cities || [];
        if (!this.isEditMode && this.cities.length) {
          this.ledger.city = this.cities[0].CityId;
        }
        this.tryPatchEdit();
      },
      error: (err: any) => this.errorHandlingService.errors(err),
    });
  }

  tryPatchEdit() {
    this.dropdownsLoaded++;
    if (this.isEditMode && !this.editLoaded && this.dropdownsLoaded >= 4) {
      this.loadLedgerForEdit(this.editLedgerId);
      this.editLoaded = true;
    }
  }

  loadLedgerForEdit(ledgerId: number) {
    this.isLoading = true;

    this.ledgerService.getLedger(ledgerId).subscribe({
      next: (res: any) => {
        const e = res.ledger;
        if (e) {
          this.ledger = {
            ledgerId: e.ledgerId,
            ledgerName: e.ledgerName,
            printName: e.printName,
            parentGroup: Number(e.parentId),
            ledgerStatus: Number(e.ledgerStatusId),
            openingBalance: e.openingAmt,
            openingBalanceMode: Number(e.modeId),
            city: e.city,
            contactPersonName: e.contactPersonName || '',
            gstno: e.gstno || '',
            address: e.address1,
            address2: e.address2,
            address3: e.address3,
            state: e.state,
            district: e.district,
            phone: e.phone,
            cell: e.mobile,
            email: e.email,
            tranMode: Number(e.transactionModeId),
            tin: e.tin,
            pan: e.pan,
            bankName: e.bankName,
            saccode: e.saccode,
            adharCardNo: e.adharCardNo,
            ifscCode: e.ifsccode,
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
        this.errorHandlingService.errors(err);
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
      ledgerId: this.ledger.ledgerId,
      ledgerName: this.ledger.ledgerName,
      printName: this.ledger.printName,
      parentId: Number(this.ledger.parentGroup),
      ledgerStatusId: Number(this.ledger.ledgerStatus),
      openingAmt: Number(this.ledger.openingBalance),
      modeId: Number(this.ledger.openingBalanceMode),
      transactionModeId: Number(this.ledger.tranMode),
      protected: Boolean(this.ledger.protected),
      disabled: Boolean(this.ledger.disabled),
      address1: this.ledger.address,
      address2: this.ledger.address2,
      address3: this.ledger.address3,
      city: this.ledger.city,
      district: this.ledger.district,
      state: this.ledger.state,
      contactPersonName: this.ledger.contactPersonName,
      gstno: this.ledger.gstno,
      phone: this.ledger.phone,
      mobile: this.ledger.cell,
      email: this.ledger.email,
      tin: this.ledger.tin,
      pan: this.ledger.pan,
      bankName: this.ledger.bankName,
      saccode: this.ledger.saccode,
      adharCardNo: this.ledger.adharCardNo,
      ifscCode: this.ledger.ifscCode,
      bankAcctNo: this.ledger.bankAcctNo,
      accountBranch: this.ledger.accountBranch,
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
        this.errorHandlingService.errors(err);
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
