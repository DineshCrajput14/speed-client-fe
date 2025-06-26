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
  @Input() selectedEntry: any = null;
  @Output() saved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  form: FormGroup;

  constructor(private fb: FormBuilder, private service: LedgersService) {
    this.form = this.fb.group({
      ledgerName: ['', Validators.required],
      printName: [''],
      parentGroup: [''],
      ledgerStatus: ['Regular'],
      openingBalance: [0],
      city: [''],
      contactPerson: [''],
      address: [''],
      state: ['Punjab'],
      district: [''],
      phone: [''],
      fax: [''],
      cell: [''],
      email: [''],
      gstNo: [''],
      tranMode: ['Credit and Cash'],
      ledgerFolio: [''],
      misc: [''],
    });
  }

  ngOnInit(): void {
    if (this.isEditMode && this.selectedEntry) {
      this.form.patchValue(this.selectedEntry);
    }
  }

  onSubmit() {
    if (this.form.invalid) return;

    const data = this.form.value;
    if (this.isEditMode && this.selectedEntry?.id) {
      this.service.update({ id: this.selectedEntry.id, ...data }).subscribe(() => {
        this.saved.emit();
      });
    } else {
      this.service.add(data).subscribe(() => {
        this.saved.emit();
      });
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
