import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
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
export class LedgersEditorComponent implements OnInit {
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

    if (this.isEditMode && this.selectedEntry) {
      this.form.patchValue({
        ledgerName: this.selectedEntry.ledgerName,
        printName: this.selectedEntry.printName,
        parentGroup: this.selectedEntry.parentGroup,
        ledgerStatus: this.selectedEntry.ledgerStatus,
        openingBalance: this.selectedEntry.openingBalance,
        openingBalanceMode: this.selectedEntry.openingBalanceMode,
        city: this.selectedEntry.city,
        contactPerson: this.selectedEntry.contactPerson,
        address: this.selectedEntry.address,
        state: this.selectedEntry.state,
        district: this.selectedEntry.district,
        phone: this.selectedEntry.phone,
        fax: this.selectedEntry.fax,
        cell: this.selectedEntry.cell,
        email: this.selectedEntry.email,
        gstNo: this.selectedEntry.gstNo,
        tranMode: this.selectedEntry.tranMode,
        ledgerFolio: this.selectedEntry.ledgerFolio,
        misc: this.selectedEntry.misc,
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

    const payload = this.form.value;
    if (this.isEditMode) {
      this.service.update(payload).subscribe(() => this.saved.emit());
    } else {
      this.service.add(payload).subscribe(() => this.saved.emit());
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
