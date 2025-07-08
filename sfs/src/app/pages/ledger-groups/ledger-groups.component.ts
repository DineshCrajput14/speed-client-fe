// ledger-groups.component.ts
import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BsModalService } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { LedgerGroupsService } from './ledger-groups.service';
import { LedgerGroupEditorComponent } from './ledger-groups-editor/ledger-group-editor.component';
import { GridApi, ModuleRegistry } from 'ag-grid-community';
import { ClientSideRowModelModule } from 'ag-grid-community'; // ✅ Required for basic grid features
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

// ✅ Register AG Grid modules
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
  isLoading = false;
  gridApi!: GridApi;
  rowCount = 0;
  onClose = new Subject<boolean>();
  ledgerGroups: any[] = [];
  companyID: number = 2;

  defaultColDef = { resizable: true };

  gridColumnDefsLedgerGroups: ColDef[] = [
    {
      headerName: 'Ledger Group Name',
      field: 'GroupName',
      width: 280,
      sortable: true,
      sort: 'asc',
      filter: true,
    },
    {
      headerName: 'Category',
      field: 'CategoryName',
      width: 180,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Parent Group',
      field: 'ParentGroupName',
      width: 180,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Action',
      field: 'Action',
      width: 155,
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
    this.title.setTitle('Ledger Groups');
    this.getLedgerGroups();
  }

  getLedgerGroups() {
    this.isLoading = true;
    this.rowCount = 0;
    this.ledgerGroups = [];
    const companyID = 2;
    this.ledgerGroupsService.getAll(companyID).subscribe({
      next: (result) => {
        if (Array.isArray(result) && result.length) {
          this.ledgerGroups = result;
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
        'Ledger Group Name': row.data.GroupName,
        Category: row.data.CategoryName,
        'Parent Group': row.data.ParentGroupName,
      });
    });
    this.excelService.exportAsExcelFile(excelFileRecord, 'ledger-groups');
  }

  editLedgerGroupModal(data: any) {
    console.log('🟡 Data received in editLedgerGroupModal:', data); // <-- PRINT here
    const bsModalRef = this.modalService.show(LedgerGroupEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        editLedgerGroupId: data.GroupID,
        formState: 'EDIT',
        companyID: 2,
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
        companyID: 2,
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
    const name = data?.LedgerGroupName ?? 'this group';
    console.log('Confirmed. Deleting ID:', data.GroupID);
    const bsModalRef = this.modalService.show(DeleteModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        message: `Do you want to remove the ledger group <b>"${name}"</b>?`,
        name: name,
       
      },
    });

    bsModalRef.content?.onClose?.subscribe({
      
      next: (resultConfirm: boolean) => {
       
        if (resultConfirm) {
          console.log('Confirmed. Deleting ID:', data.GroupID);
          this.ledgerGroupsService.delete(data.GroupID,this.companyID).subscribe({
            next: () => {
              this.getLedgerGroups();
              this.toastrMessage.showSuccessMessage('Ledger Group Deleted');
            },
            error: (error) => {
              this.isLoading = false;
              this.errorHandlingService.errors(error);
            },
          });
        } else {
          console.log('User cancelled deletion.');
        }
      },
    });
  }

  // deleteLedgerGroupModal(data: any) {
  //   let name: string = data.LedgerGroupName;
  //   if (!name) return;

  //   const bsModalRef = this.modalService.show(DeleteModalComponent, {
  //     animated: true,
  //     backdrop: 'static',
  //     keyboard: false,
  //     class: 'modal-md',
  //     initialState: {
  //       message: `Do you want to remove the ledger group ?`,
  //       // message: `Do you want to remove the ledger group <b> "${name}" </b> ?`,
  //       name: name,
  //     },
  //   });

  //   if (bsModalRef.content && bsModalRef.content.onClose) {
  //     const subscription = bsModalRef.content.onClose.subscribe({
  //       next: (resultConfirm: boolean) => {
  //         if (resultConfirm) {
  //           this.ledgerGroupsService.delete(data.LedgerGroupID).subscribe({
  //             next: () => {
  //               this.getLedgerGroups();
  //               this.toastrMessage.showSuccessMessage('Ledger Group Deleted');
  //             },
  //             error: (error) => {
  //               this.isLoading = false;
  //               this.errorHandlingService.errors(error);
  //             },
  //           });
  //         }
  //         subscription.unsubscribe();
  //       },
  //     });
  //   }
  // }
}
