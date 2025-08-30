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
import { LedgersService } from '../../ledgers/ledgers.service';
import { GlobalService } from '../../../utils/services/global.service';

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

  companyId: number;

  rowData: any[] = [];
  columnDefs: ColDef[] = [
    {
      headerName: 'Date',
      field: 'VoucherDate',
      sortable: true,
      filter: 'agDateColumnFilter',
      width: 250,
      valueFormatter: (params) =>
        params.value ? new Date(params.value).toLocaleDateString() : '',
    },
    {
      headerName: 'Particular',
      field: 'VouchrNo',
      sortable: true,
      filter: true,
      width: 250,
    },
    {
      headerName: 'Voucher No',
      field: 'VoucherNo',
      sortable: true,
      filter: true,
      width: 250,
    },
    {
      headerName: 'Voucher Name',
      field: 'Vchr',
      sortable: true,
      filter: true,
      width: 250,
    },
    {
      headerName: 'Ledger Name',
      field: 'LedgerName',
      sortable: true,
      filter: true,
      width: 200,
    },
    {
      headerName: 'Amount',
      field: 'Amount',
      sortable: true,
      filter: true,
      width: 200,
      valueFormatter: (params) =>
        params.value != null ? params.value.toLocaleString() : '',
    },
    {
      headerName: 'Account Type',
      field: 'AcctType',
      sortable: true,
      filter: true,
      width: 200,
    },
  ];

  defaultColDef = { resizable: true };

  constructor(
    private title: Title,
    private ledgerReportService: LedgerReportService,
    private excelService: ExcelService,
    private ledgersService: LedgersService,
    private toastrMessage: ToastrMessage,
    private errorHandlingService: ErrorHandlingService,
    private globalService: GlobalService
  ) {
    this.companyId = this.globalService.getCompanyId() ?? 0;
  }

  ngOnInit() {
    this.title.setTitle('Ledger Report | SFS');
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
    this.ledgersService.getAll(this.companyId).subscribe({
      next: (result: any) => {
        this.ledgers = Array.isArray(result) ? result : [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastrMessage.showWarning('Failed to fetch ledgers.');
      },
    });
  }

  getLedgerReport() {
    if (!this.ledgerId || !this.fromDt || !this.toDt) {
      this.toastrMessage.showWarning('Please select ledger name');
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
        next: (result: any) => {
          if (result?.data?.length && Array.isArray(result.data[0])) {
            this.rowData = result.data[0];
          } else if (Array.isArray(result)) {
            this.rowData = result;
          } else {
            this.rowData = [];
          }
          this.rowCount = this.rowData.length;
          if (this.rowCount === 0) {
            this.toastrMessage.showWarning('No ledger records found');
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
        'Voucher No': row.data.VoucherNo,
        'Voucher Date': row.data.VoucherDate
          ? new Date(row.data.VoucherDate).toLocaleDateString()
          : '',
        'Voucher Name': row.data.Vchr,
        'Ledger Name': row.data.LedgerName,
        Amount: row.data.Amount,
        'Account Type': row.data.AcctType,
      });
    });

    this.excelService.exportAsExcelFile(excelFileRecord, 'ledger-report');
  }
}
