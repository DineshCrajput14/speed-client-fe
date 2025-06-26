import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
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

  constructor(private fb: FormBuilder, private service: LedgersService) {
    this.form = this.fb.group({
      ledgerName: ['', Validators.required],
      printName: [''],
      parentGroup: [''],
      ledgerStatus: ['Regular'],
      openingBalance: [0],
      openingBalanceMode: [2],
      city: [''],
      contactPerson: [''],
      address: [''],
      state: [''],
      district: [''],
      phone: [''],
      cell: [''],
      email: [''],
      gstNo: [''],
      tranMode: [''],
      misc: [''],
    });
  }

  ngOnInit(): void {
    this.fetchLedgerModes();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedEntry'] && this.selectedEntry && this.isEditMode) {
      this.form.patchValue({
        ledgerName: this.selectedEntry.LedgerName,
        printName: this.selectedEntry.PrintName,
        parentGroup: this.selectedEntry.ParentGroup,
        ledgerStatus: this.selectedEntry.LedgerStatusID,
        openingBalance: this.selectedEntry.OpeningAmt,
        openingBalanceMode: this.selectedEntry.ModeID,
        city: this.selectedEntry.City,
        contactPerson: this.selectedEntry.ContactPerson,
        address: this.selectedEntry.Address,
        state: this.selectedEntry.State,
        district: this.selectedEntry.District,
        phone: this.selectedEntry.Phone,
        cell: this.selectedEntry.Cell,
        email: this.selectedEntry.Email,
        gstNo: this.selectedEntry.GSTNo,
        tranMode: this.selectedEntry.TranMode,
        misc: this.selectedEntry.Misc,
      });
      
    }
  }

  fetchLedgerModes() {
    fetch('http://localhost:8800/api/misc/getLedgerMode?companyID=2')
      .then((res) => res.json())
      .then((data) => {
        this.ledgerModes = data.Groups;
      })
      .catch((err) => console.error('Failed to fetch ledger modes', err));
  }

  onSubmit() {
    if (this.form.invalid) return;
  
    const payload: any = {
      companyID: 2,
      ledgerName: this.form.value.ledgerName,
      ledgerStatusID: this.form.value.ledgerStatus,
      gstno: this.form.value.gstNo,
      address: this.form.value.address,
      city: this.form.value.city,
      mode: this.form.value.openingBalanceMode,
      openingAmt: this.form.value.openingBalance,
      enabled: 1
    };
    

    if (this.isEditMode && this.selectedEntry?.LedgerID) {
      payload['ledgerID'] = this.selectedEntry.LedgerID;
  
      this.service.updateLedger(payload).subscribe({
        next: () => this.saved.emit(),
        error: err => console.error('Update failed', err)
      });
  
    } else {

      this.service.saveLedger(payload).subscribe({
        next: () => this.saved.emit(),
        error: err => console.error('Save failed', err)
      });
    }
  }
  

  onCancel() {
    this.cancel.emit();
  }
}
