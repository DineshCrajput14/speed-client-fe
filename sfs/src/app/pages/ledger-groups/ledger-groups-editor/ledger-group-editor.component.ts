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
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LedgerGroupsService, LedgerGroup } from '../ledger-groups.service';
import { CommonModule } from '@angular/common';
import { GlobalService } from '../../../utils/services/global.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ledger-group-editor',
  templateUrl: './ledger-group-editor.component.html',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
})
export class LedgerGroupEditorComponent implements OnInit, OnChanges {
  @Input() group: LedgerGroup = {
    LedgerGroupID: 0,
    LedgerGroupName: '',
    ParentName: '',
    Category: '',
  };
  @Input() isEditMode = false;
  @Input() companyID: number = 0;
  @Output() saved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  form: FormGroup;
  parentGroups: any[] = [];
  categoryList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private service: LedgerGroupsService,
    private globalservice: GlobalService,
    private router: Router
  ) {
    this.form = this.fb.group({
      LedgerGroupName: ['', Validators.required],
      ParentName: [''],
      CategoryID: ['', Validators.required],
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['group'] && this.group) {
      const categoryName = this.group.Category || '';
      this.form.patchValue({
        LedgerGroupName: this.group.LedgerGroupName || '',
        ParentName: this.group.ParentName || '',
        Category: categoryName,
      });
    }
  }

  ngOnInit() {
    this.companyID = Number(this.globalservice.getCompanyID()) || 0;
    if (this.companyID) {
      this.service.getLedgerCategories(this.companyID).subscribe((res) => {
        this.categoryList = res?.Groups || [];
        this.service.getAllFromApi(this.companyID).subscribe((res) => {
          this.parentGroups = res?.Groups || [];
          if (this.group) {
            let categoryId = '';
            if (this.group.Category) {
              categoryId = this.getCategoryIdByName(this.group.Category);
            } else if (this.group.ParentName) {
              const parent = this.parentGroups.find(
                (g) => g.GroupName === this.group.ParentName
              );
              if (parent) {
                categoryId = this.getCategoryIdByName(parent.CategoryName);
              }
            }
            this.form.patchValue({
              LedgerGroupName: this.group.LedgerGroupName || '',
              ParentName: this.group.ParentName || '',
              CategoryID: categoryId,
            });
          }
        });
      });
    }
    this.form.get('ParentName')?.valueChanges.subscribe((parentName) => {
      const parent = this.parentGroups.find((g) => g.GroupName === parentName);
      if (parent && parent.CategoryName) {
        const cat = this.categoryList.find(
          (c) =>
            c.CategoryName.trim().toLowerCase() ===
            parent.CategoryName.trim().toLowerCase()
        );
        if (cat) {
          this.form.get('CategoryID')?.setValue(String(cat.CategoryID));
        } else {
          this.form.get('CategoryID')?.setValue('');
        }
      } else {
        this.form.get('CategoryID')?.setValue('');
      }
    });
  }

  getCategoryIdByName(name: string): string {
    const cat = this.categoryList.find((c) => c.CategoryName === name);
    return cat ? String(cat.CategoryID) : '';
  }

  getCategoryNameById(id: string): string {
    const cat = this.categoryList.find(
      (c) => String(c.CategoryID) === String(id)
    );
    return cat ? cat.CategoryName : '';
  }

  onSubmit() {
    if (this.form.invalid) return;
  
    const data = {
      LedgerGroupID: this.group.LedgerGroupID,
      LedgerGroupName: this.form.value.LedgerGroupName,
      GroupDesc: this.form.value.LedgerGroupName,
      ParentID: this.getParentIdByName(this.form.value.ParentName),
      CategoryID: this.form.value.CategoryID,
      Protected: this.group.Protected || 0
    };
  
    if (this.isEditMode) {
      this.service.updateGroup(data, this.companyID).subscribe({
        next: () => {
          alert('Ledger Group updated!');
          this.saved.emit();
        },
        error: (err) => {
          alert('Update failed!');
          console.error(err);
        }
      });
    } else {
      this.service.saveGroup(data, this.companyID).subscribe({
        next: () => {
          alert('Ledger Group saved!');
          this.saved.emit();
        },
        error: (err) => {
          alert('Save failed!');
          console.error(err);
        }
      });
    }
  }
  

  getParentIdByName(name: string): number {
    const parent = this.parentGroups.find((g) => g.GroupName === name);
    return parent ? parent.GroupID : 0;
  }

  onCancel() {
    this.cancel.emit();
  }
}
