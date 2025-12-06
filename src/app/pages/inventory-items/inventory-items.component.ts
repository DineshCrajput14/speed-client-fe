import { Component, OnInit, Optional } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

import { InventoryItemsService } from './inventory-items.service';
import { EditDeleteRendererComponent } from '../common/renderer/edit-delete-rendered.component';
import { DeleteModalComponent } from '../common/delete-modal/delete-modal.component';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';
import { GlobalService } from '../../utils/services/global.service';
import { InventoryItemsEditorComponent } from './items-editor/inventory-items-editor.component';
import { LedgersService } from '../ledgers/ledgers.service';
import { InventoryGroupsService } from '../inventory-groups/inventory-groups.service';

@Component({
  selector: 'app-inventory-items',
  templateUrl: './inventory-items.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, AgGridModule],
})
export class InventoryItemsComponent implements OnInit {
  gridApi: any;
  items: any[] = [];
  parentGroups: any[] = [];

  rowCount = 0;
  isLoading = false;

  search = {
    itemName: '',
    groupId: undefined as number | undefined,
    sorting: 'nameAsc',
  };

  itemDetails: any = {};

  defaultColDef = { resizable: true };

  gridColumnDefs = [
    {
      headerName: 'Item Name',
      field: 'itemName',
      width: 120,
      sortable: true,
      filter: true,
    },

    {
      headerName: 'Action',
      field: 'action',
      width: 120,
      cellRenderer: EditDeleteRendererComponent,
      cellRendererParams: {
        onEdit: (data: any) => this.editItemModal(data),
        onDelete: (data: any) => this.deleteItemModal(data),
      },
    },
  ];

  constructor(
    private itemsService: InventoryItemsService,
    private modalService: BsModalService,
    private toastr: ToastrMessage,
    private inventoryGroupsService: InventoryGroupsService,
    private errorHandler: ErrorHandlingService,
    public global: GlobalService,
    @Optional() public bsModalRef: BsModalRef
  ) {}

  ngOnInit() {
    this.getParentGroups();
    this.getItems(false);
  }

  getParentGroups() {
    this.inventoryGroupsService.getAll().subscribe({
      next: (res: any) => {
        this.parentGroups = res;
      },
      error: (err) => this.errorHandler.errors(err),
    });
  }

  getItems(showLoader = false) {
    if (showLoader) this.isLoading = true;

    this.itemsService.getAll({ ...this.search, t: Date.now() }).subscribe({
      next: (result: any) => {
        const raw = result?.data || result?.items || result || [];

        this.items = raw.map((item: any) => ({
          ...item,
          itemId: Array.isArray(item?.itemId)
            ? item.itemId[0]
            : item?.itemId ?? null,
          cessRate: Array.isArray(item?.cessRate)
            ? item.cessRate[0]
            : item?.cessRate,
          adlCessRate: Array.isArray(item?.adlCessRate)
            ? item.adlCessRate[0]
            : item?.adlCessRate,
        }));

        this.rowCount = this.items.length;

        if (this.gridApi) {
          this.gridApi.setRowData(this.items);
          this.selectFirstRow();
        }

        this.isLoading = false;
      },

      error: (err) => {
        console.error('API ERROR', err);
        this.isLoading = false;
        this.errorHandler.errors(err);
      },
    });
  }

  onGridReady(params: any) {
    this.gridApi = params.api;

    if (this.items?.length) {
      this.gridApi.setRowData(this.items);
      this.selectFirstRow();
    }
  }

  selectFirstRow() {
    setTimeout(() => {
      const firstRow = this.gridApi?.getDisplayedRowAtIndex(0);
      if (firstRow) {
        firstRow.setSelected(true);
        this.itemDetails = firstRow.data;
      } else {
        this.itemDetails = {};
      }
    }, 50);
  }

  onRowClicked(event: any) {
    this.itemDetails = event.data;
  }

  newItemModal() {
    const modalRef = this.modalService.show(InventoryItemsEditorComponent, {
      class: 'modal-xl',
      backdrop: 'static',
      initialState: { formState: 'NEW' },
    });

    modalRef.content?.onClose?.subscribe(() => this.getItems());
  }

  editItemModal(data: any) {
    const modalRef = this.modalService.show(InventoryItemsEditorComponent, {
      class: 'modal-xl',
      backdrop: 'static',
      initialState: {
        editItemId: data.itemId,
        formState: 'EDIT',
      },
    });

    modalRef.content?.onClose?.subscribe(() => this.getItems());
  }

  deleteItemModal(data: any) {
    const modalRef = this.modalService.show(DeleteModalComponent, {
      class: 'modal-md',
      initialState: { message: 'Do you want to remove this inventory item?' },
    });

    modalRef.content?.onClose?.subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.itemsService.deleteItem(data.itemId).subscribe({
          next: () => {
            this.toastr.showSuccessMessage('Item deleted successfully');
            this.getItems();
          },
          error: (err) => this.errorHandler.errors(err),
        });
      }
    });
  }

  openMoreFilters() {
    console.log('More filters clicked');
  }

  onFilterChanged(e: any) {
    this.rowCount = e.api.getDisplayedRowCount();
  }
}
