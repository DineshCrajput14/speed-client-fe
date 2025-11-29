import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BsModalService } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { GridApi, ModuleRegistry, ColDef } from 'ag-grid-community';
import { ClientSideRowModelModule } from 'ag-grid-community';
import { InventoryGroupsService } from './inventory-groups.service';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';
import { EditDeleteRendererComponent } from '../common/renderer/edit-delete-rendered.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DeleteModalComponent } from '../common/delete-modal/delete-modal.component';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';
import { ExcelService } from '../common/export-file.service';
import { NoRecordFoundImageComponent } from '../common/no-record-found-image.component';
import { AppIsLoadingComponent } from '../common/app-is-loading.component';
import { AgGridModule } from 'ag-grid-angular';
import { ToastrModule } from 'ngx-toastr';
import { GlobalService } from '../../utils/services/global.service';
import type { GridReadyEvent } from 'ag-grid-community';
import { InventoryGroupEditorComponent } from './inventory-groups-editor/inventory-groups-editor.component';

ModuleRegistry.registerModules([ClientSideRowModelModule]);

@Component({
  selector: 'app-inventory-groups',
  standalone: true,
  templateUrl: './inventory-groups.component.html',
  imports: [
    CommonModule,
    FormsModule,
    NoRecordFoundImageComponent,
    AppIsLoadingComponent,
    AgGridModule,
    ToastrModule,
  ],
})
export class InventoryGroupsComponent implements OnInit {
  showInfo = false;
  infoMessage = '';
  isLoading = false;
  gridApi!: GridApi;
  rowCount = 0;

  onClose = new Subject<boolean>();
  inventoryGroups: any[] = [];

  companyId: number;

  defaultColDef = { resizable: true };

  gridColumnDefsInventoryGroups: ColDef[] = [
    {
      headerName: 'Name',
      field: 'groupName',
      width: 350,
      sortable: true,
      sort: 'asc',
      filter: true,
    },

    {
      headerName: 'Parent Name',
      field: 'parentName',
      width: 280,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Action',
      field: 'Action',
      width: 220,
      cellRenderer: EditDeleteRendererComponent,
      cellRendererParams: {
        onEdit: this.editInventoryGroupModal.bind(this),
        onDelete: this.deleteInventoryGroupModal.bind(this),
      },
    },
  ];

  constructor(
    private title: Title,
    private inventoryGroupsService: InventoryGroupsService,
    private toastrMessage: ToastrMessage,
    private modalService: BsModalService,
    private excelService: ExcelService,
    private errorHandlingService: ErrorHandlingService,
    private globalService: GlobalService
  ) {
    this.companyId = this.globalService.getCompanyId() ?? 0;
  }

  ngOnInit() {
    this.title.setTitle('Inventory Groups | SFS');
    this.getInventoryGroups();
  }

  getInventoryGroups() {
    this.isLoading = true;
    this.rowCount = 0;
    this.inventoryGroups = [];

    this.inventoryGroupsService.getAll(this.companyId).subscribe({
      next: (result) => {
        if (Array.isArray(result) && result.length) {
          this.inventoryGroups = result.map((item: any) => ({
            ...item,
            categoryName:
              item.categoryName || item?.category?.categoryName || '',
            parentName: item.parentName || item?.parent?.groupName || '',
          }));

          this.rowCount = this.inventoryGroups.length;
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandlingService.errors(error);
      },
    });
  }

  onGridReady(params: GridReadyEvent) {
    this.gridApi = params.api;
  }

  onFilterChanged(params: { api: GridApi }) {
    this.rowCount = params.api?.getDisplayedRowCount();
  }

  exportFile() {
    const exportList: any[] = [];

    this.gridApi.forEachNodeAfterFilterAndSort((row: any, index: number) => {
      exportList.push({
        'Sr No.': index + 1,
        'Group Name': row.data.groupName,
        Category: row.data.categoryName,
        'Parent Group': row.data.parentName,
      });
    });

    this.excelService.exportAsExcelFile(exportList, 'inventory-groups');
  }

  showInfoModal(message: string) {
    this.infoMessage = message;
    this.showInfo = true;
  }

  closeInfoModal() {
    this.showInfo = false;
  }

  editInventoryGroupModal(data: any) {
    if (data.protected === 1) {
      this.showInfoModal(
        'This group is protected and required by the system. It cannot be edited.'
      );
      return;
    }

    const bsModalRef = this.modalService.show(InventoryGroupEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        editGroupId: data.groupId,
        formState: 'EDIT',
        companyId: this.companyId,
      },
    });

    bsModalRef.content?.onClose?.subscribe({
      next: (result: boolean) => {
        if (result) this.getInventoryGroups();
      },
    });
  }

  newInventoryGroupModal() {
    const bsModalRef = this.modalService.show(InventoryGroupEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        formState: 'NEW',
        companyId: this.companyId,
      },
    });

    bsModalRef.content?.onClose?.subscribe({
      next: (result: boolean) => {
        if (result) this.getInventoryGroups();
      },
    });
  }

  deleteInventoryGroupModal(data: any) {
    if (data.protected === 1) {
      this.showInfoModal(
        'This group is protected and required by the system. It cannot be removed.'
      );
      return;
    }

    const groupId = data?.inventoryGroupId ?? data?.groupId;
    if (!groupId) return;

    const bsModalRef = this.modalService.show(DeleteModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        message: `Do you want to delete this inventory group?`,
      },
    });

    bsModalRef.content?.onClose?.subscribe({
      next: (confirmed: boolean) => {
        if (confirmed) {
          this.inventoryGroupsService.delete(groupId, this.companyId).subscribe({
            next: () => {
              this.getInventoryGroups();
              this.toastrMessage.showSuccessMessage('Inventory Group Deleted');
            },
            error: (error) => this.errorHandlingService.errors(error),
          });
        }
      },
    });
  }
}
