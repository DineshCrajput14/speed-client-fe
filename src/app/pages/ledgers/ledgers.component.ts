import { Component, OnInit, Optional } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
import { ToastrModule } from 'ngx-toastr';

import { Ledger, LedgersService } from './ledgers.service';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';
import { AuthService } from '../../utils/services/auth.service';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';
import { EditDeleteRendererComponent } from '../common/renderer/edit-delete-rendered.component';
import { LedgersEditorComponent } from './ledgers-editor/ledgers-editor.component';
import { DeleteModalComponent } from '../common/delete-modal/delete-modal.component';
import { CacheService } from '../../utils/services/cache.service';
import { AppIsLoadingComponent } from '../common/app-is-loading.component';
import { ExcelService } from '../common/export-file.service';
import { NoRecordFoundImageComponent } from '../common/no-record-found-image.component';

@Component({
  selector: 'app-ledger',
  templateUrl: './ledgers.component.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AppIsLoadingComponent,
    AgGridModule,
    ToastrModule,
    NoRecordFoundImageComponent,
  ],
})
export class LedgerComponent implements OnInit {
  isLoading = false;
  gridApi: any;
  ledgers: Ledger[] = [];
  isShowLoadingSpinner = true;
  defaultColDef = { resizable: true };
  parentGroups: any[] = [];
  gridRowDataLedgers: any[] = [];
  ledgerStatuses: any[] = [];
  ledgerDetails: any = {};
  ledgerId: any;
  rowCount = 0;

  search = {
    ledgerName: '',
    statusId: undefined as string | undefined,
    mobileNo: '',
    gstNo: '',
    email: '',
    parentGroupId: undefined as number | undefined,
  };
  gridColumnDefsLedgers = [
    {
      headerName: 'Ledger Name',
      field: 'ledgerName',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Parent Group',
      field: 'parentGroupName',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Action',
      field: 'action',
      width: 150,
      cellRenderer: EditDeleteRendererComponent,
      cellRendererParams: {
        onEdit: this.editLedgerModal.bind(this),
        onDelete: this.deleteLedgerModal.bind(this),
      },
    },
  ];

  constructor(
    private title: Title,
    public ledgersService: LedgersService,
    private toastrMessage: ToastrMessage,
    private excelService: ExcelService,
    @Optional() public bsModalRef: BsModalRef,
    public authService: AuthService,
    private modalService: BsModalService,
    private errorHandlingService: ErrorHandlingService,
    private cacheService: CacheService
  ) {}

  ngOnInit() {
    this.title.setTitle('Ledgers | SFS');
    this.loadSearchParamsFromCache();
    this.getLedgerStatuses();
    this.getParentGroups();
  }
  getLedgerStatuses() {
    this.ledgersService.getLedgerStatus(2).subscribe({
      next: (result: any) => {
        this.ledgerStatuses = result.ledgerStatus || [];
        const defaultNA = this.ledgerStatuses.find(
          (s: any) => s.ledgerStatus === 'N/A'
        );
        if (defaultNA) {
          this.search.statusId = defaultNA.ledgerStatusId;
        }
      },
      error: (err: any) => this.errorHandlingService.errors(err),
    });
  }
  getParentGroups() {
    this.ledgersService.getParentGroups().subscribe({
      next: (result: any) => {
        this.parentGroups = result.ledgerGroup || [];
        this.search.parentGroupId = undefined;
      },
      error: (err: any) => this.errorHandlingService.errors(err),
    });
  }
  // onLedgerSelectionChanged() {
  //   const selectedRows = this.gridApi.getSelectedRows();
  //   if (selectedRows.length > 0) {
  //     this.ledgerDetails = selectedRows[0];
  //   }
  // }
  selectLedgerById() {
    if (this.gridApi?.getRowNode(0)) {
      this.gridApi.getRowNode(0).setSelected(true);
      this.ledgerDetails = this.gridApi.getRowNode(0).data;
    }
  }
  getLedgerStatusName(id: number) {
    const status = this.ledgerStatuses.find((s) => s.ledgerStatusId === id);
    return status ? status.ledgerStatus : '';
  }
  getLedgers() {
    this.gridRowDataLedgers = [];
    this.rowCount = 0;
    const params: any = {};

    if (this.search.ledgerName)
      params.ledgerName = this.search.ledgerName.trim();
    if (this.search.statusId) params.statusId = this.search.statusId;
    if (this.search.parentGroupId)
      params.parentGroupId = this.search.parentGroupId;

    this.isLoading = true;
    this.isShowLoadingSpinner = true;
    this.saveSearchParamsToCache();

    this.ledgersService.getLedgerList(params).subscribe({
      next: (result: any) => {
        const ledgers = result.Ledgers || [];
        if (ledgers.length) {
          this.gridRowDataLedgers = ledgers.map((ledger: Ledger) => ({
            ...ledger,
            parentGroupName:
              ledger.parentGroup?.name || ledger['groupName'] || '',
          }));
          this.rowCount = this.gridRowDataLedgers.length;
        } else {
          this.gridRowDataLedgers = [];
          this.rowCount = 0;
          this.toastrMessage.showWarning('No ledger records found');
        }
        this.isLoading = false;
        this.isShowLoadingSpinner = false;
        this.getParentGroups();
      },
      error: (err: any) => {
        this.isLoading = false;
        this.isShowLoadingSpinner = false;
        this.errorHandlingService.errors(err);
      },
    });
  }
  onRowClicked(event: any) {
    this.ledgerDetails = event.data;
  }
  newLedgerModal() {
    this.modalService.show(LedgersEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-xl',
    });
  }
  editLedgerModal(data: any) {
    this.modalService.show(LedgersEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-xl',
      initialState: {
        editLedgerId: data.ledgerId,
        formState: 'EDIT',
        companyId: 2,
      },
    });
  }
  deleteLedgerModal(data: any) {
    const name = this.gridRowDataLedgers.find(
      (ledger) => ledger.ledgerId === data.ledgerId
    )?.ledgerName;
    if (!name) return;

    const modalRef = this.modalService.show(DeleteModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        message: `Do you want to remove ledger <b>"${name}"</b>?`,
        name,
      },
    });

    modalRef.content?.onClose?.subscribe((resultConfirm: boolean) => {
      if (resultConfirm) {
        this.ledgersService
          .deleteLedger({ companyId: 2, ledgerId: data.ledgerId })
          .subscribe({
            next: () => {
              this.toastrMessage.showSuccessMessage(
                'Ledger deleted successfully'
              );
              this.getLedgers();
            },
            error: (error) => {
              this.errorHandlingService.errors(error);
            },
          });
      }
    });
  }
  saveSearchParamsToCache() {
    this.cacheService.ledger = { search: { ...this.search } };
  }
  loadSearchParamsFromCache() {
    const params = this.cacheService.ledger?.search || {};
    this.search = {
      ledgerName: params.ledgerName || '',
      statusId: params.statusId,
      mobileNo: params.mobileNo || '',
      email: params.email || '',
      gstNo: params.gstNo || '',
      parentGroupId: params.parentGroupId,
    };
    this.getLedgers();
  }
  exportFile() {
    let excelFileRecord: any[] = [];
    this.gridApi.forEachNodeAfterFilterAndSort((row: any, index: number) => {
      excelFileRecord.push({
        'Sr No.': index + 1,
        'Ledger Name': row.data.ledgerName,
        'Parent Group': row.data.parentGroupName,
      });
    });
    this.excelService.exportAsExcelFile(excelFileRecord, 'ledger-groups');
  }
  onGridReady(params: any) {
    this.gridApi = params.api;
    setTimeout(() => {
      if (this.gridRowDataLedgers.length > 0) {
        this.gridApi.getRowNode(0)?.setSelected(true);
        this.ledgerDetails = this.gridRowDataLedgers[0];
      }
    }, 100);
  }
  onFilterChanged(params: any) {
    this.rowCount = params.api.getDisplayedRowCount();
  }
}
