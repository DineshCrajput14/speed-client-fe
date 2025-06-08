import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LedgerGroupsService, LedgerGroup } from '../ledger-groups.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ledger-group-editor',
  templateUrl: './ledger-group-editor.component.html',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
})
export class LedgerGroupEditorComponent implements OnInit {
  @Input() group: LedgerGroup = {
    LedgerGroupID: 0,
    LedgerGroupName: '',
    ParentName: '',
    Category: '',
  };
  @Input() isEditMode = false;
  @Output() saved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  form: FormGroup;

  constructor(private fb: FormBuilder, private service: LedgerGroupsService) {
    this.form = this.fb.group({
      LedgerGroupName: ['', Validators.required],
      ParentName: [''],
      Category: [''],
    });
  }

  ngOnInit() {
    if (this.group) {
      this.form.patchValue({
        LedgerGroupName: this.group.LedgerGroupName || '',
        ParentName: this.group.ParentName || '',
        Category: this.group.Category || '',
      });
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    const data: LedgerGroup = {
      LedgerGroupID: this.group.LedgerGroupID,
      LedgerGroupName: this.form.value.LedgerGroupName,
      ParentName: this.form.value.ParentName,
      Category: this.form.value.Category,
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
