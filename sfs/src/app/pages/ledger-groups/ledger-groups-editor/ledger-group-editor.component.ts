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
import { GlobalService } from '../../../utils/services/global.service';
import { Router } from '@angular/router';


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
    @Input() companyID: number = 0;

  form: FormGroup;
    parentGroups: any[] = [];
    categoryList: any[] = [];
  

  constructor(
    private fb: FormBuilder, 
    private service: LedgerGroupsService,
    private globalservice: GlobalService,
    private router: Router ) 
      {
      this.form = this.fb.group({
      LedgerGroupName: ['', Validators.required],
      ParentName: [''],
      Category: [''],
      CategoryID: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.companyID = Number(this.globalservice.getCompanyID()) || 0;
    if (this.group) {
      this.form.patchValue({
        LedgerGroupName: this.group.LedgerGroupName || '',
        ParentName: this.group.ParentName || '',
        Category: this.group.Category || '',
      });
    }
  //   this.form.get('ParentName')?.valueChanges.subscribe(parentName => {
  //   const parent = this.parentGroups.find(g => g.GroupName === parentName);
  //   if (parent) {
  //     const cat = this.categoryList.find(c => c.CategoryName === parent.CategoryName);
  //     if (cat) {
  //       this.form.get('CategoryID')?.setValue(cat.CategoryID);
  //     }
  //   }
  // });
    console.log('Parent groups:', this.companyID);
     if (this.companyID) {
      this.service.getAllFromApi(this.companyID).subscribe(res => {
        this.parentGroups = res?.Groups || [];
        console.log('prepare group',this.parentGroups);
      });
    }
     if (this.companyID) {
    this.service.getLedgerCategories(this.companyID).subscribe(res => {
      console.log('hello cateogry',res);
      //  this.categoryList = res?.Category || [];
      this.categoryList = res?.Groups  || [];
// Safe for both formats




      console.log('prepare cateogry',this.categoryList);
    });
    // this.service.getAllFromApi(this.companyID).subscribe(res => {
    //   this.parentGroups = res?.Groups || [];
    // });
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
