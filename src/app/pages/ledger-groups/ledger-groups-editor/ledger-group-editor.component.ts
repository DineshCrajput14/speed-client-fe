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
    ledgerGroupId: 0,
    ledgerGroupName: '',
    parentName: '',
    categoryId: '',
    protected: 0,
  };

  parentGroups: any[] = [];
  categoryList: any[] = [];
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
    this.getCategoriesAndParents();
    if (this.formState === 'EDIT' && this.editLedgerGroupId) {
      this.getLedgerGroup(this.editLedgerGroupId);
    }
  }

  get isEditMode() {
    return this.formState === 'EDIT';
  }

  getCategoriesAndParents() {
    if (this.companyId) {
      this.ledgerGroupsService
        .getLedgerCategories(this.companyId)
        .subscribe((res) => {
          this.categoryList = res?.Groups || [];
          this.ledgerGroupsService
            .getAllFromApi(this.companyId)
            .subscribe((res) => {
              this.parentGroups = res?.groups || [];
            });
        });
    }
  }

  getLedgerGroup(Id: number) {
    this.isLoading = true;
    this.ledgerGroupsService.getGroupById(Id, this.companyId).subscribe({
      next: (result) => {
        const group = result.ledgerGroup?.[0];
        if (group) {
          this.ledgerGroup = {
            ledgerGroupId: group.groupId,
            ledgerGroupName: group.groupName || '',
            parentName: group.parentName || '',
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
      ledgerGroupName: this.ledgerGroup.ledgerGroupName,
      groupDesc: this.ledgerGroup.ledgerGroupName,
      parentId: this.getParentIdByName(this.ledgerGroup.parentName),
      categoryId: this.ledgerGroup.categoryId,
      Protected: this.ledgerGroup.protected || 0,
    };

    const request =
      this.formState === 'EDIT' && this.editLedgerGroupId
        ? this.ledgerGroupsService.updateGroup(
            { ...data, ledgerGroupId: this.editLedgerGroupId },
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
          this.form.resetForm();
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
    const parent = this.parentGroups.find((res) => res.groupName === name);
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
