import {
  Component,
  OnInit,
  HostListener,
  ViewChild,
  Input,
} from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { LedgerGroupsService } from '../ledger-groups.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { CancelService } from '../../../utils/services/cancel.service';
import { AgGridModule } from 'ag-grid-angular';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { ToastrModule } from 'ngx-toastr';
import { GlobalService } from '../../../utils/services/global.service';

@Component({
  selector: 'app-ledger-group-editor',
  templateUrl: './ledger-group-editor.component.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AppIsLoadingComponent,
    AgGridModule,
    ToastrModule,
  ],
})
export class LedgerGroupEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;

  @Input() formState: 'NEW' | 'EDIT' = 'NEW';
  @Input() companyId: number = 0;
  @Input() editLedgerGroupId!: number;

  isLoading = false;
  dataChanged = false;

  ledgerGroup = {
    groupId: 0,
    groupName: '',
    parentName: '',
    parentId: '',
    categoryName: '',
    categoryId: '',
    protected: 0,
  };
  groups: any[] = [];
  categories: any[] = [];
  onClose = new Subject<boolean>();

  constructor(
    public bsModalRef: BsModalRef,
    private ledgerGroupsService: LedgerGroupsService,
    private errorHandlingService: ErrorHandlingService,
    private cancelService: CancelService,
    private toastrMessage: ToastrMessage,
    private globalSerive: GlobalService
  ) {}

  ngOnInit() {
    this.getCategoriesAndGroups().then(() => {
      if (this.formState === 'EDIT' && this.editLedgerGroupId) {
        this.getLedgerGroup(this.editLedgerGroupId);
      } else {
        this.ledgerGroup.parentId = '';
      }
    });
  }

  get isEditMode() {
    return this.formState === 'EDIT';
  }
  onParentGroupChange() {
    const selectedParent = this.groups.find(
      (g) => g.groupId == this.ledgerGroup.parentId
    );
    if (selectedParent && selectedParent.categoryName) {
      const cat = this.categories.find(
        (c) => c.categoryName === selectedParent.categoryName
      );
      if (cat) {
        this.ledgerGroup.categoryId = cat.categoryId;
      }
    }
  }
  getCategoriesAndGroups(): Promise<void> {
    return new Promise((resolve) => {
      if (this.companyId) {
        this.ledgerGroupsService
          .getCategories(this.companyId)
          .subscribe((res) => {
            this.categories = res?.categories || [];
            this.ledgerGroupsService
              .getAllFromApi(this.companyId)
              .subscribe((res) => {
                this.groups = res?.groups || [];
                resolve();
              });
          });
      } else {
        resolve();
      }
    });
  }

  getLedgerGroup(Id: number) {
    this.isLoading = true;
    this.ledgerGroupsService.getGroupById(Id, this.companyId).subscribe({
      next: (result) => {
        const group = result.ledgerGroup?.[0];
        if (group) {
          const parent = this.groups.find(
            (g) =>
              g.groupName.trim().toLowerCase() ===
              (group.parentName || '').trim().toLowerCase()
          );
          this.ledgerGroup = {
            groupId: group.groupId,
            groupName: group.groupName || '',
            parentName: group.parentName || '',
            parentId: parent ? parent.groupId : '', // <-- yahi fix hai!
            categoryName: group.categoryName || '',
            categoryId: group.categoryId || '',
            protected: 0,
          };
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandlingService.errors(error);
      },
    });
  }
  save() {
    this.saveLedgerGroup(true);
  }

  markTouched(form: NgForm) {
    Object.values(form.controls).forEach((control) => {
      control?.markAsTouched();
    });
  }

  saveAndAddMore() {
    this.saveLedgerGroup(false);
  }

  saveLedgerGroup(closeTheModal: boolean) {
    this.isLoading = true;
    this.dataChanged = true;

    const data = {
      groupId: this.ledgerGroup.groupId,
      groupName: this.ledgerGroup.groupName,
      groupDesc: this.ledgerGroup.groupName,
      parentId: this.ledgerGroup.parentId,
      categoryId: this.ledgerGroup.categoryId,
      protected: this.ledgerGroup.protected || 0,
    };

    const request =
      this.formState === 'EDIT' && this.editLedgerGroupId
        ? this.ledgerGroupsService.updateGroup(
            { ...data, groupId: this.editLedgerGroupId },
            this.companyId
          )
        : this.ledgerGroupsService.saveGroup(data, this.companyId);

    request.subscribe({
      next: () => {
        if (closeTheModal) {
          this.onClose.next(this.dataChanged);
          this.bsModalRef.hide();
          this.toastrMessage.showSuccessMessage(
            this.formState === 'EDIT'
              ? 'Ledger Group Updated'
              : 'Ledger Group Added'
          );
        } else {
          this.formState = 'NEW';
          this.toastrMessage.showSuccessMessage('Ledger Group Added');
          this.form.resetForm({
            groupName: '',
            parentName: '',
            categoryId: '',
            protected: 0,
          });

          this.isLoading = false;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandlingService.errors(error);
      },
    });
  }
  getParentIdByName(name: string): number {
    const parent = this.groups.find((res) => res.groupName === name);
    return parent ? parent.groupId : 0;
  }

  @HostListener('document:keydown.escape', ['$event'])
  onKeyEscape() {
    if (document.getElementsByClassName('modal').length < 2) {
      this.cancel();
    }
  }

  cancel() {
    if (this.isLoading) return;

    if (!this.form.dirty || this.dataChanged) {
      this.onClose.next(this.dataChanged);
      this.bsModalRef.hide();
      return;
    }

    this.cancelService.cancel(this.bsModalRef);
  }
}
