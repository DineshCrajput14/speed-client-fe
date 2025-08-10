import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Subject } from 'rxjs';
import { GridApi, ModuleRegistry, ColDef } from 'ag-grid-community';
import { ClientSideRowModelModule } from 'ag-grid-community';
import type { GridReadyEvent } from 'ag-grid-community';
import { LedgerReportService } from './ledger-report.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { ExcelService } from '../../common/export-file.service';
import { NoRecordFoundImageComponent } from '../../common/no-record-found-image.component';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
import { ToastrModule } from 'ngx-toastr';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { AccountVoucherService } from '../../account-voucher/account-voucher.service';

ModuleRegistry.registerModules([ClientSideRowModelModule]);

@Component({
  selector: 'app-ledger-report',
  standalone: true,
  templateUrl: './ledger-report.component.html',
  imports: [
    CommonModule,
    FormsModule,
    NoRecordFoundImageComponent,
    AppIsLoadingComponent,
    AgGridModule,
    ToastrModule,
  ],
})
export class LedgerReportComponent implements OnInit {
  showInfo = false;
  infoMessage = '';
  isLoading = false;
  gridApi!: GridApi;
  rowCount = 0;
  onClose = new Subject<boolean>();

  ledgers: any[] = [];
  ledgerId: number | null = null; 
  fromDt: string = '';
  toDt: string = '';

  companyId: number = 2;

  voucherTypes: any[] = []; 

  rowData: any[] = []; 
  columnDefs: ColDef[] = [
    {
      headerName: 'Voucher No',
      field: 'voucherNo',
      sortable: true,
      filter: true,
      width: 150,
    },
    {
      headerName: 'Voucher Date',
      field: 'voucherDate',
      sortable: true,
      filter: 'agDateColumnFilter',
      width: 150,
      valueFormatter: (params) =>
        params.value ? new Date(params.value).toLocaleDateString() : '',
    },
    {
      headerName: 'Voucher Name',
      field: 'voucherName',
      sortable: true,
      filter: true,
      width: 150,
    },
    {
      headerName: 'Ledger Name',
      field: 'ledgerName',
      sortable: true,
      filter: true,
      width: 150,
    },
    {
      headerName: 'Amount',
      field: 'amount',
      sortable: true,
      filter: true,
      width: 120,
      valueFormatter: (params) => params.value?.toLocaleString(),
    },
    {
      headerName: 'Account Type',
      field: 'acctType',
      sortable: true,
      filter: true,
      width: 130,
    },
  ];

  defaultColDef = { resizable: true };

  constructor(
    private title: Title,
    private ledgerReportService: LedgerReportService,
    private excelService: ExcelService,
    private accountVoucherService: AccountVoucherService,
    private toastrMessage: ToastrMessage,
    private errorHandlingService: ErrorHandlingService
  ) {}

  ngOnInit() {
    this.title.setTitle('Ledger Report');
    const today = new Date();
    this.fromDt = this.toIsoDateString(today);
    this.toDt = this.toIsoDateString(today);
    this.getVoucherTypes();
  }

  toIsoDateString(date: Date): string {
    return date.toISOString().slice(0, 10);
  }
  getVoucherTypes() {
    this.isLoading = true;
    this.accountVoucherService.getVoucherTypes().subscribe({
      next: (result) => {
        if (result?.voucherType?.length) {
          this.voucherTypes = result.voucherType;
            // this.search.voucherTypeId = this.voucherTypes[0].VoucherTypeId;
          this.getLedgerReport();
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastrMessage.showWarning('Failed to fetch voucher types.');
      },
    });
  }

  getLedgerReport() {
    if (!this.ledgerId || !this.fromDt || !this.toDt) {
      this.toastrMessage.showWarning('Please fill all required fields');
      return;
    }

    this.isLoading = true;
    this.rowCount = 0;
    this.rowData = [];

    this.ledgerReportService
      .getLedgerReport({
        companyId: this.companyId,
        ledgerId: this.ledgerId,
        fromDt: this.fromDt,
        toDt: this.toDt,
      })
      .subscribe({
        next: (result) => {
          if (Array.isArray(result) && result.length) {
            this.rowData = result;
            this.rowCount = result.length;
          } else {
            this.rowData = [];
            this.rowCount = 0;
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
    this.rowCount = params.api?.getDisplayedRowCount() ?? 0;
  }

  onExport() {
    if (!this.gridApi) return;

    let excelFileRecord: any[] = [];
    this.gridApi.forEachNodeAfterFilterAndSort((row: any, index: number) => {
      excelFileRecord.push({
        'Sr No.': index + 1,
        'Voucher No': row.data.voucherNo,
        'Voucher Date': row.data.voucherDate
          ? new Date(row.data.voucherDate).toLocaleDateString()
          : '',
        'Voucher Name': row.data.voucherName,
        'Ledger Name': row.data.ledgerName,
        Amount: row.data.amount,
        'Account Type': row.data.acctType,
      });
    });
    this.excelService.exportAsExcelFile(excelFileRecord, 'ledger-report');
  }
}
