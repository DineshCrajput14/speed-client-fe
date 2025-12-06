import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
} from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';

import { InventoryItemsService } from '../inventory-items.service';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { CancelService } from '../../../utils/services/cancel.service';
import { GlobalService } from '../../../utils/services/global.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';

@Component({
  selector: 'app-inventory-items-editor',
  standalone: true,
  templateUrl: './inventory-items-editor.component.html',
  imports: [CommonModule, FormsModule, AppIsLoadingComponent],
})
export class InventoryItemsEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;

  formState: 'NEW' | 'EDIT' = 'NEW';
  editItemId: number | null = null;
  companyId!: number;

  isLoading = false;
  dataChanged = false;
  onClose = new Subject<boolean>();

  // Main Item Model
  item: any = {
    itemName: '',
    printName: '',
    groupId: '',
    unitId: '',
    reportUnitId: '',
    salePrice: null,
    purchasePrice: null,
    hsnCode: '',
    isService: 0,
    itemEnabled: 1,
  };

  constructor(
    public bsModalRef: BsModalRef,
    private itemsService: InventoryItemsService,
    private toastr: ToastrMessage,
    private cancelService: CancelService,
    private error: ErrorHandlingService,
    private global: GlobalService
  ) {}

  ngOnInit(): void {
    this.companyId = this.global.getCompanyId() ?? 0;

    if (this.formState === 'EDIT' && this.editItemId) {
      this.getItem(this.editItemId);
    }
  }

  getItem(id: number) {
    this.isLoading = true;

    this.itemsService.getById(id).subscribe({
      next: (res: any) => {
        const d = res.data || {};

        this.item = {
          itemName: d.itemName,
          printName: d.printName,
          groupId: d.groupId,
          unitId: d.unitId,
          reportUnitId: d.reportUnitId,
          salePrice: d.salePrice,
          purchasePrice: d.purchasePrice,
          hsnCode: d.hsnCode,
          isService: d.isService,
          itemEnabled: d.itemEnabled,
        };

        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.error.errors(err);
      }
    });
  }

  save(closeModal: boolean = true) {
    this.isLoading = true;
    this.dataChanged = true;

    const payload = {
      ...this.item,
      companyId: this.companyId,
    };

    if (this.formState === 'EDIT' && this.editItemId) {
      payload['itemId'] = this.editItemId;
    }

    const request =
      this.formState === 'EDIT'
        ? this.itemsService.updateItem(payload)
        : this.itemsService.saveItem(payload);

    request.subscribe({
      next: () => {
        if (closeModal) {
          this.toastr.showSuccessMessage(
            this.formState === 'EDIT'
              ? 'Item Updated Successfully'
              : 'Item Added Successfully'
          );
          this.onClose.next(true);
          this.bsModalRef.hide();
        } else {
          this.resetForm();
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.error.errors(err);
      }
    });
  }

  saveAndAddMore() {
    this.save(false);
  }

  resetForm() {
    this.form.resetForm();
    this.item = {
      itemName: '',
      printName: '',
      groupId: '',
      unitId: '',
      reportUnitId: '',
      salePrice: null,
      purchasePrice: null,
      hsnCode: '',
      isService: 0,
      itemEnabled: 1,
    };
  }

  cancel() {
    if (this.form.dirty && !this.dataChanged) {
      this.cancelService.cancel(this.bsModalRef);
      return;
    }
    this.onClose.next(false);
    this.bsModalRef.hide();
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    this.cancel();
  }
}
