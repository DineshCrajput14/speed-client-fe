import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { LedgerEntry, Ledger, LedgersService } from '../ledgers.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ledgers-editor',
  templateUrl: './ledgers-editor.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
})
export class LedgersEditorComponent implements OnInit {
  @Input() entry: LedgerEntry = {
    id: 0,
    voucherType: '',
    voucherDate: '',
    voucherNo: '',
    ledgerId: 0,
  };
  @Input() ledgers: Ledger[] = [];
  @Input() isEditMode = false;
  @Output() saved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  form: FormGroup;

  constructor(private fb: FormBuilder, private service: LedgersService) {
    this.form = this.fb.group({
      voucherType: ['', Validators.required],
      voucherDate: ['', Validators.required],
      voucherNo: ['', Validators.required],
      ledgerId: ['', Validators.required],
    });
  }

  ngOnInit() {
    if (this.entry) {
      this.form.patchValue({
        voucherType: this.entry.voucherType,
        voucherDate: this.entry.voucherDate,
        voucherNo: this.entry.voucherNo,
        ledgerId: this.entry.ledgerId,
      });
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    const data: LedgerEntry = {
      id: this.entry.id,
      voucherType: this.form.value.voucherType,
      voucherDate: this.form.value.voucherDate,
      voucherNo: this.form.value.voucherNo,
      ledgerId: +this.form.value.ledgerId,
    };
    if (this.isEditMode) {
      this.service.update(data).subscribe(() => this.saved.emit());
    } else {
      this.service.add(data).subscribe(() => this.saved.emit());
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
