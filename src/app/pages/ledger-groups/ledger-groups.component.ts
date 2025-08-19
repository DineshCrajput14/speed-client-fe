import { Component, Input, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BsModalService } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { LedgerGroupsService } from './ledger-groups.service';
import { GridApi, ModuleRegistry } from 'ag-grid-community';
import { ClientSideRowModelModule } from 'ag-grid-community';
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
import { ColDef } from 'ag-grid-community';
import type { GridReadyEvent } from 'ag-grid-community';
import { ToastrModule } from 'ngx-toastr';
import { LedgerGroupEditorComponent } from './ledger-groups-editor/ledger-group-editor.component';

ModuleRegistry.registerModules([ClientSideRowModelModule]);

@Component({
  selector: 'app-ledger-groups',
  standalone: true,
  templateUrl: './ledger-groups.component.html',
  imports: [
    CommonModule,
    FormsModule,
    NoRecordFoundImageComponent,
    AppIsLoadingComponent,
    AgGridModule,
    ToastrModule,
  ],
})
export class LedgerGroupsComponent implements OnInit {
  showInfo = false;
  infoMessage = '';
  isLoading = false;
  gridApi!: GridApi;
  rowCount = 0;
  onClose = new Subject<boolean>();
  ledgerGroups: any[] = [];
  globalService: any;
  companyId: number = 2;

  defaultColDef = { resizable: true };

  gridColumnDefsLedgerGroups: ColDef[] = [
    {
      headerName: 'Ledger Group Name',
      field: 'groupName',
      width: 350,
      sortable: true,
      sort: 'asc',
      filter: true,
    },
    {
      headerName: 'Category',
      field: 'categoryName',
      width: 280,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Parent Group',
      field: 'parentName',
      width: 280,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Action',
      field: 'Action',
      width: 280,
      cellRenderer: EditDeleteRendererComponent,
      cellRendererParams: {
        onEdit: this.editLedgerGroupModal.bind(this),
        onDelete: this.deleteLedgerGroupModal.bind(this),
      },
    },
  ];

  constructor(
    private title: Title,
    private ledgerGroupsService: LedgerGroupsService,
    private toastrMessage: ToastrMessage,
    private modalService: BsModalService,
    private excelService: ExcelService,
    private errorHandlingService: ErrorHandlingService
  ) {}

  ngOnInit() {
    this.title.setTitle('Ledger Groups| SFS');
    this.getLedgerGroups();
  }

  getLedgerGroups() {
    this.isLoading = true;
    this.rowCount = 0;
    this.ledgerGroups = [];
    const companyId = 2;
    this.ledgerGroupsService.getAll(companyId).subscribe({
      next: (result) => {
        if (Array.isArray(result) && result.length) {
          this.ledgerGroups = result.map((group: any) => {
            return {
              ...group,
              categoryName:
                group.categoryName || group?.category?.categoryName || '',
              parentName: group.parentName || group?.parent?.groupName || '',
            };
          });
          this.rowCount = this.ledgerGroups.length;
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandlingService.errors(error);
      },
    });
  }

  closeInfoModal() {
    this.showInfo = false;
  }
  onGridReady(params: GridReadyEvent) {
    this.gridApi = params.api;
  }

  onFilterChanged(params: { api: GridApi }) {
    this.rowCount = params.api?.getDisplayedRowCount();
  }

  exportFile() {
    let excelFileRecord: any[] = [];
    this.gridApi.forEachNodeAfterFilterAndSort((row: any, index: number) => {
      excelFileRecord.push({
        'Sr No.': index + 1,
        'Ledger Group Name': row.data.groupName,
        Category: row.data.categoryName,
        'Parent Group': row.data.parentName,
      });
    });
    this.excelService.exportAsExcelFile(excelFileRecord, 'ledger-groups');
  }

  showInfoModals(message: string) {
    this.infoMessage = message;
    this.showInfo = true;
  }

  closeInfoModals() {
    this.showInfo = false;
  }

  showInfoModal(message: string) {
    this.modalService.show(DeleteModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        message,
      },
    });
  }

  editLedgerGroupModal(data: any) {
    if (data.protected === 1) {
      this.showInfoModals(
        'This Is A System Protected Group, And Required For Basic Functionality. So It Cannot Be Edited.'
      );
      return;
    }
    const bsModalRef = this.modalService.show(LedgerGroupEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        editLedgerGroupId: data.groupId,
        formState: 'EDIT',
        companyId: 2,
      },
    });
    if (bsModalRef.content && bsModalRef.content.onClose) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) this.getLedgerGroups();
          subscription.unsubscribe();
        },
      });
    }
  }

  newLedgerGroupModal() {
    const bsModalRef = this.modalService.show(LedgerGroupEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        formState: 'NEW',
        companyId: 2,
      },
    });
    if (bsModalRef.content && bsModalRef.content.onClose) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) this.getLedgerGroups();
          subscription.unsubscribe();
        },
      });
    }
  }

  deleteLedgerGroupModal(data: any) {
    if (data.protected === 1) {
      this.showInfoModals(
        'This Is A System Protected Group, And Required For Basic Functionality. So It Cannot Be Removed.'
      );
      return;
    }
    const groupId = data?.ledgerGroupId ?? data?.groupId;

    if (!groupId) {
      return;
    }

    const bsModalRef = this.modalService.show(DeleteModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        message: `Do you want to remove the ledger group?`,
      },
    });

    bsModalRef.content?.onClose?.subscribe({
      next: (resultConfirm: boolean) => {
        if (resultConfirm) {
          this.ledgerGroupsService.delete(groupId, this.companyId).subscribe({
            next: () => {
              this.getLedgerGroups();
              this.toastrMessage.showSuccessMessage('Ledger Group Deleted');
            },
            error: (error) => {
              this.isLoading = false;
              this.errorHandlingService.errors(error);
            },
          });
        }
      },
    });
  }
}
