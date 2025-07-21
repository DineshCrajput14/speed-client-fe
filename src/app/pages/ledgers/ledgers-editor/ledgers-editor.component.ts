import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Ledger, LedgersService } from '../ledgers.service';

@Component({
  selector: 'app-ledgers-editor',
  templateUrl: './ledgers-editor.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
})
export class LedgersEditorComponent implements OnInit, OnChanges {
  @Input() ledgers: Ledger[] = [];
  @Input() isEditMode = false;
  @Input() selectedEntry: any;

  @Output() saved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  form: FormGroup;
  ledgerModes: any[] = [];
  ledgerGroups: any[] = [];
  ledgerStatusList: any[] = [];
  cities: any[] = [];

  constructor(private fb: FormBuilder, private service: LedgersService) {
    this.form = this.fb.group({
      ledgerName: ['', Validators.required],
      printName: [''],
      parentGroup: [],
      ledgerStatus: [1, Validators.required],
      openingBalance: [0],
      openingBalanceMode: [2],
      city: [''],
      contactPerson: [''],
      address: [''],
      address2: [''],
      address3: [''],
      state: [''],
      district: [''],
      phone: [''],
      cell: [''],
      email: [''],
      gstNo: [''],
      tin: [''],
      pan: [''],
      tranMode: [''],
      saccode: [''],
      adharCardNo: [''],
      ifscCode: [''],
      disabled: [false],
      protected: [false],
      bankAcctNo: [''],
      accountBranch: [''],
    });
  }

  ngOnInit(): void {
    this.getLedgerGroups();
    this.getLedgerModes();
    this.getLedgerStatus();
    this.getCities();
  }

  getLedgerGroups() {
    this.service
      .getLedgerGroups()
      .toPromise()
      .then((data) => {
        this.ledgerGroups = data.ledgerGroup || [];
        if (!this.isEditMode && this.ledgerGroups.length > 0) {
          this.form.patchValue({ parentGroup: this.ledgerGroups[0].GroupId });
        }
        this.tryPatchEdit();
      });
  }

  getLedgerModes() {
    this.service
      .getLedgerModes()
      .toPromise()
      .then((data) => {
        this.ledgerModes = data.ledgerMode || [];
        if (!this.isEditMode && this.ledgerModes.length > 0) {
          this.form.patchValue({
            openingBalanceMode: this.ledgerModes[0].ledgerModeId,
          });
        }
        this.tryPatchEdit();
      });
  }

  getLedgerStatus() {
    this.service
      .getLedgerStatus()
      .toPromise()
      .then((data) => {
        this.ledgerStatusList = data.ledgerStatusId || [];
        if (!this.isEditMode && this.ledgerStatusList.length > 0) {
          this.form.patchValue({
            ledgerStatus: this.ledgerStatusList[0].LedgerStatusId,
          });
        }
        this.tryPatchEdit();
      });
  }

  getCities() {
    this.service
      .getCities()
      .toPromise()
      .then((data) => {
        this.cities = data.cities || [];
        if (!this.isEditMode && this.cities.length > 0) {
          this.form.patchValue({ city: this.cities[0].CityId });
        }
        this.tryPatchEdit();
      });
  }

  private dropdownsLoaded = 0;
  private tryPatchEdit() {
    this.dropdownsLoaded++;
    if (this.isEditMode && this.dropdownsLoaded >= 4) {
      this.saveFormForEdit();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['selectedEntry'] && this.selectedEntry && this.isEditMode) {
      this.saveFormForEdit();
    }
  }

  saveFormForEdit() {
    const e = this.selectedEntry;
    if (!e) return;

    const matchedCity = this.getCityNameById(e.CityId) || e.City || '';
    this.form.patchValue({
      ledgerName: e.ledgerName || e.LedgerName,
      printName: e.printName || e.PrintName,
      parentGroup: e.parentId || e.ParentId,
      ledgerStatus: Number(e.ledgerStatusId || e.LedgerStatusId || 1),
      openingBalance: e.openingAmt || e.OpeningAmt,
      openingBalanceMode: Number(this.selectedEntry?.ModeId || 2),
      city: matchedCity,
      contactPerson: e.ContactPersonName || e.ContactPerson,
      address: e.address1 || e.Address1 || e.Address,
      address2: e.address2 || '',
      address3: e.address3 || '',
      state: e.state || '',
      district: e.district || '',
      phone: e.Phone || '',
      cell: e.Mobile || e.Cell,
      email: e.email || '',
      gstNo: e.gstno || e.GSTNO || '',
      tranMode: e.TransactionModeId || e.TranMode || 1,
      tin: e.tin || '',
      pan: e.pan || '',
      saccode: e.saccode || '',
      adharCardNo: e.adharCardNo || '',
      ifscCode: e.ifscCode || '',
      protected: e.protected || false,
      disabled: e.disabled || false,
      bankAcctNo: e.bankAcctNo || '',
      accountBranch: e.accountBranch || '',
    });
  }

  getCityNameById(Id: number): string | undefined {
    const city = this.cities.find((c) => c.CityId === Number(Id));
    return city?.CityName;
  }

  saveLedgers() {
    if (this.form.invalid) return;

    const formValue = this.form.value;

    const payload = {
      companyId: 2,
      ledgerId:
        this.isEditMode && this.selectedEntry?.LedgerId
          ? Number(this.selectedEntry.LedgerId)
          : undefined,

      ledgerName: formValue.ledgerName?.trim(),
      printName: formValue.printName?.trim(),
      parentId: Number(formValue.parentGroup),
      ledgerStatusId: Number(formValue.ledgerStatus) || 1,
      gstno: formValue.gstNo?.trim(),
      address1: formValue.address?.trim(),
      address2: formValue.address2?.trim(),
      address3: formValue.address3?.trim(),
      ContactPersonName: formValue.contactPerson?.trim(),
      city: formValue.city,
      district: formValue.district?.trim(),
      state: formValue.state?.trim(),
      Mobile: formValue.cell?.trim(),
      Phone: formValue.phone?.trim(),
      email: formValue.email?.trim(),
      tin: formValue.tin?.trim(),
      pan: formValue.pan?.trim(),
      ModeId: Number(formValue.openingBalanceMode),
      disabled: !!formValue.disabled,
      TransactionModeId: Number(formValue.tranMode),
      saccode: formValue.saccode?.trim(),
      adharCardNo: formValue.adharCardNo?.trim(),
      ifscCode: formValue.ifscCode?.trim(),
      protected: !!formValue.protected,
      bankAcctNo: formValue.bankAcctNo?.trim(),
      accountBranch: formValue.accountBranch?.trim(),
      openingAmt: Number(formValue.openingBalance),
    };

    const saveOrUpdate$ = this.isEditMode
      ? this.service.updateLedger(payload)
      : this.service.saveLedger(payload);

    saveOrUpdate$.subscribe({
      next: () => {
        alert(this.isEditMode ? 'Ledger Updated!' : 'Ledger Saved!');
        this.saved.emit();
      },
      error: (err) => {
        alert(this.isEditMode ? 'Update Failed!' : 'Save Failed!');
      },
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
