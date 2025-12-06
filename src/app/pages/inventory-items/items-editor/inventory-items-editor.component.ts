import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';

import { InventoryItemsService } from '../inventory-items.service';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { CancelService } from '../../../utils/services/cancel.service';
import { GlobalService } from '../../../utils/services/global.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { InventoryUnitService } from '../../inventory-units/inventory-units.service';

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

  isLoading = false;
  dataChanged = false;
  onClose = new Subject<boolean>();

  companyId!: number;

  units: any[] = [];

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
    itemEnabled: true,
    localPurPostingAccId: '',
    localPurTaxClassId: '',
    localSalePostingAccId: '',
    localSaleTaxClassId: '',
    centralPurPostingAccId: '',
    centralPurTaxClassId: '',
    centralSalePostingAccId: '',
    centralSaleTaxClassId: '',
    importPostingAccId: '',
    importTaxClassId: '',
    exportPostingAccId: '',
    exportTaxClassId: '',
  };
  postingAccounts = [
    { id: 1, name: 'Pesticides Purchase' },
    { id: 2, name: 'Pesticides Sale' },
    { id: 3, name: 'Printing & Stationary' },
    { id: 4, name: 'Petrol & Diesel Expenses' },
  ];

  taxClasses = [
    { id: 1, label: 'GST @ 5%' },
    { id: 2, label: 'GST @ 12%' },
    { id: 3, label: 'GST @ 18%' },
    { id: 4, label: 'GST @ 28%' },
  ];

  taxList = [
    { id: 1, label: 'GST @ 5%' },
    { id: 2, label: 'GST @ 12%' },
    { id: 3, label: 'GST @ 18%' },
    { id: 4, label: 'GST @ 28%' },
  ];

  taxHistory: any[] = [];

  constructor(
    public bsModalRef: BsModalRef,
    private itemsService: InventoryItemsService,
    private toastr: ToastrMessage,
    private inventoryUnitService: InventoryUnitService,
    private cancelService: CancelService,
    private errorHandler: ErrorHandlingService,
    private global: GlobalService
  ) {}

  ngOnInit(): void {
    this.companyId = this.global.getCompanyId() ?? 0;

    this.getUnits();

    if (this.formState === 'EDIT' && this.editItemId) {
      this.getItem(this.editItemId);
    }
  }

  getUnits() {
    this.inventoryUnitService.getinventoryUnits(this.companyId).subscribe({
      next: (res) => {
        this.units = res?.units || [];
      },
      error: (err) => this.errorHandler.errors(err),
    });
  }

  addTaxRow() {
    this.taxHistory.push({
      uptoDate: '',
      localSale: null,
      localPurchase: null,
      interSale: null,
      interPurchase: null,
      exportSale: null,
      exportPurchase: null,
    });
  }

  getItem(itemId: number) {
    this.isLoading = true;

    this.itemsService.getById(itemId).subscribe({
      next: (res: any) => {
        const d = res.data || {};

        this.item = {
          itemName: d.itemName,
          printName: d.printName,
          groupId: d.groupId,
          unitId: d.unitId,
          reportUnitId: d.reportUnitId,
          salePrice: d.salePrice,
          maxRp: d.maxRp,
          purchasePrice: d.purchasePrice,
          hsnCode: d.hsnCode,
          isService: d.isService,
          itemEnabled: d.itemEnabled,

          localPurPostingAccId: d.localPurPostingAccId,
          localPurTaxClassId: d.localPurTaxClassId,
          localSalePostingAccId: d.localSalePostingAccId,
          localSaleTaxClassId: d.localSaleTaxClassId,

          centralPurPostingAccId: d.centralPurPostingAccId,
          centralPurTaxClassId: d.centralPurTaxClassId,
          centralSalePostingAccId: d.centralSalePostingAccId,
          centralSaleTaxClassId: d.centralSaleTaxClassId,

          importPostingAccId: d.importPostingAccId,
          importTaxClassId: d.importTaxClassId,
          exportPostingAccId: d.exportPostingAccId,
          exportTaxClassId: d.exportTaxClassId,
        };

        this.taxHistory = d.taxHistory || [];

        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandler.errors(err);
      },
    });
  }

  removeTaxRow(index: number) {
    this.taxHistory.splice(index, 1);
  }

  save(closeModal: boolean = true) {
    this.isLoading = true;
    this.dataChanged = true;

    const payload: any = {
      ...this.item,
      taxHistory: this.taxHistory,
      companyId: this.companyId,
    };

    if (this.formState === 'EDIT' && this.editItemId) {
      payload.itemId = this.editItemId;
    }

    const request =
      this.formState === 'EDIT'
        ? this.itemsService.updateItem(payload)
        : this.itemsService.saveItem(payload);

    request.subscribe({
      next: () => {
        this.toastr.showSuccessMessage(
          this.formState === 'EDIT'
            ? 'Item Updated Successfully'
            : 'Item Added Successfully'
        );

        if (closeModal) {
          this.onClose.next(true);
          this.bsModalRef.hide();
        } else {
          this.resetForm();
        }

        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandler.errors(err);
      },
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

    this.taxHistory = [];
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
