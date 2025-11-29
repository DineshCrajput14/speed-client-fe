import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  Input,
} from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { CancelService } from '../../../utils/services/cancel.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { ToastrModule } from 'ngx-toastr';
import { InventoryGroupsService } from '../inventory-groups.service';

@Component({
  selector: 'app-inventory-group-editor',
  templateUrl: './inventory-groups-editor.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, AppIsLoadingComponent, ToastrModule],
})
export class InventoryGroupEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;

  @Input() formState: 'NEW' | 'EDIT' = 'NEW';
  @Input() companyId: number = 0;
  // @Input() editGroupId!: number;
  
  editGroupId!: number;
  isLoading = false;
  dataChanged = false;
  groups: any[] = [];

  group = {
    groupId: 0,
    groupName: '',
    parentId: '',
    disabled: 0,
    fields: [] as string[],
  };

  onClose = new Subject<boolean>();

  constructor(
    public bsModalRef: BsModalRef,
    private inventoryService: InventoryGroupsService,
    private toaster: ToastrMessage,
    private cancelService: CancelService,
    private errorHandlingService: ErrorHandlingService
  ) {}

  get isEditMode() {
    return this.formState === 'EDIT';
  }

  ngOnInit()
  
  {
    this.getGroups().then(() => {
      // console.log('abcEdit',this.isEditMode)
      // console.log('abcgroupid',this.editGroupId)
      if (this.isEditMode && this.editGroupId) {

        this.getGroupById(this.editGroupId);
      }
    });
  }
  
  
  getGroups(): Promise<void> {
    ' chek what is the use promise in this code'
    return new Promise((resolve) => {
      this.inventoryService.getAll(this.companyId).subscribe((res) => {
        this.groups = res || [];
        // console.log ('abc',res)
        resolve();
      });
    });
  }

  getGroupById(groupId: number) {
    this.isLoading = true;
    this.inventoryService.getGroupById(groupId, this.companyId).subscribe({
      next: (res) => {
      const g = res?.inventoryGroup?.[0];
      // console.log ('readdata',res)
        if (g) {
          this.group = {
            groupId: g.groupId,
            groupName: g.groupName,
            parentId: g.parentId ?? null,
            disabled: g.disabled || 0,
            fields: g.fields || [],
          };
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandlingService.errors(err);
      },
    });
  }
  
  addField() {
    this.group.fields.push('');
  }

  removeField(i: number) {
    this.group.fields.splice(i, 1);
  }

  markTouched(form: NgForm) {
    Object.values(form.controls).forEach((c) => c.markAsTouched());
  }

  save() {
    this.saveGroup(true);
  }

  saveAndAddMore() {
    this.saveGroup(false);
  }

  saveGroup(closeModal: boolean) {
    this.isLoading = true;
    this.dataChanged = true;

    const payload = {
      ...this.group,
      companyId: this.companyId,
      noofFields: this.group.fields.length,
    };

    const request =
      this.isEditMode && this.editGroupId
        ? this.inventoryService.updateGroup(payload, this.companyId)
        : this.inventoryService.saveGroup(payload, this.companyId);

    request.subscribe({
      next: () => {
        const msg = this.isEditMode
          ? 'Inventory Group Updated'
          : 'Inventory Group Added';

        this.toaster.showSuccessMessage(msg);

        if (closeModal) {
          this.onClose.next(this.dataChanged);
          this.bsModalRef.hide();
        } else {
          this.form.resetForm({
            groupName: '',
            parentId: '',
            disabled: 0,
          });

          this.group.fields = [];
          this.isLoading = false;
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandlingService.errors(err);
      },
    });
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.cancel();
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
