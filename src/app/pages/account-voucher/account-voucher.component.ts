import { Component, OnInit } from '@angular/core';
import { AccountVoucherService } from './account-voucher.service';
import { CommonModule } from '@angular/common';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';
import { NoRecordFoundImageComponent } from '../common/no-record-found-image.component';
import { AppIsLoadingComponent } from '../common/app-is-loading.component';
import { AgGridModule } from 'ag-grid-angular';
import { FormsModule } from '@angular/forms';
import { ToastrModule } from 'ngx-toastr';
import moment from 'moment';

@Component({
  selector: 'app-account-voucher',
  templateUrl: './account-voucher.component.html',
  imports: [
    CommonModule,
    FormsModule,
    NoRecordFoundImageComponent,
    AppIsLoadingComponent,
    AgGridModule,
    ToastrModule,
  ],
  standalone: true,
})
export class AccountVoucherComponent implements OnInit {
  gridApiAccountingTransactions: any;
  gridRowDataAccountingTransactions = [];
  gridRowDataLedgerDetails: any[] = [];
  voucherSeriesList: any[] = [];
  rowCount: number = 0;
  gridColumnDefsLedgerDetails: any[] = [
    {
      headerName: 'Sr. No.',
      valueGetter: 'node.rowIndex + 1',
      width: 100,
    },
    {
      headerName: 'Ledger Name',
      field: 'LedgerName',
      width: 200,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Debit',
      field: 'Debit',
      width: 180,
      type: 'rightAligned',
      valueFormatter: (params: any) => {
        return params.value ? params.value.toFixed(2) : '0.00';
      },
    },
    {
      headerName: 'Credit',
      field: 'Credit',
      width: 180,
      type: 'rightAligned',
      valueFormatter: (params: any) => {
        return params.value ? params.value.toFixed(2) : '0.00';
      },
    },
  ];
  gridColumnDefsAccountingTransactions: any[] = [
    {
      headerName: 'Voucher Date',
      field: 'VoucherDate',
      width: 180,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      sort: 'asc',
      filter: true,
      valueFormatter: (params: any) => {
        return params.value ? moment(params.value).format('YYYY-MM-DD') : '';
      },
    },
    {
      headerName: 'Voucher No',
      field: 'VoucherNo',
      width: 150,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
    },
    {
      headerName: 'Amount',
      field: 'NewAmount',
      width: 100,
      type: 'rightAligned',
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
      valueFormatter: (params: any) => {
        return params.value ? params.value.toFixed(2) : '';
      },
    },
    {
      headerName: 'Voucher',
      field: 'VoucherTypeId',
      width: 120,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
      valueFormatter: (params: any) => {
        const type = this.voucherTypes.find(
          (t: any) => t.VoucherTypeId === params.value
        );
        return type ? type.VoucherName : '';
      },
    },
    {
      headerName: 'Remarks',
      field: 'Narration1',
      width: 180,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
    },
  ];

  voucherTypes: any[] = [];
  isLoading: boolean = false;
  search = {
    fromDate: new Date(),
    toDate: new Date(),
    voucherTypeId: undefined as number | undefined,
    voucherNumber: undefined as string | undefined,
    voucherSeriesId: undefined as number | undefined,
  };

  isGetAllVouchersCallComplete: boolean = false;

  constructor(
    private accountVoucherService: AccountVoucherService,
    private toastrMessage: ToastrMessage
  ) {}

  ngOnInit() {
    this.getVoucherTypes();
  }

  getVoucherTypes() {
    this.isLoading = true;
    this.accountVoucherService.getVoucherTypes().subscribe({
      next: (result) => {
        if (result?.VoucherType?.length) {
          this.voucherTypes = result.VoucherType;
          this.search.voucherTypeId = this.voucherTypes[0].VoucherTypeId;
          this.onVoucherTypeChange(this.search.voucherTypeId);
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastrMessage.showWarning('Failed to fetch voucher types.');
      },
    });
  }

  onVoucherTypeChange(voucherTypeId: any) {
    const parsedId = Number(voucherTypeId);

    if (!parsedId || isNaN(parsedId)) {
      console.warn('Invalid voucherTypeId on dropdown select:', voucherTypeId);
      return;
    }

    this.voucherSeriesList = [];
    this.search.voucherSeriesId = undefined;

    this.accountVoucherService.getVoucherSeries(2, parsedId).subscribe({
      next: (result) => {
        if (result?.VoucherSeries?.length) {
          this.voucherSeriesList = result.VoucherSeries;

          if (result.VoucherSeries.length === 1) {
            this.search.voucherSeriesId =
              result.VoucherSeries[0].VoucherSeriesId;
          }
        }
      },
      error: (error) => {
        console.error('Voucher Series API failed:', error);
        this.toastrMessage.showWarning('Failed to fetch voucher series.');
      },
    });
  }

  getAllVouchers() {
    if (!this.search.voucherTypeId) {
      this.toastrMessage.showWarning('Please select a voucher type.');
      return;
    }
    if (!this.search.fromDate || !this.search.toDate) {
      this.toastrMessage.showWarning('Please select valid dates.');
      return;
    }
    if (this.search.fromDate > this.search.toDate) {
      this.toastrMessage.showWarning(
        'To Date should not be less than From Date.'
      );
      return;
    }

    this.isLoading = true;
    this.gridRowDataAccountingTransactions = [];
    this.rowCount = 0;

    const params: any = {
      companyID: 2,
      voucherTypeId: this.search.voucherTypeId,
      // fromDate: moment(this.search.fromDate).format('YYYY-MM-DD'),
      // toDate: moment(this.search.toDate).format('YYYY-MM-DD'),
    };
    if (this.search.voucherNumber) {
      params.voucherNumber = this.search.voucherNumber;
    }

    this.accountVoucherService.getAllVouchers(params).subscribe({
      next: (result) => {
        if (result && result.Vouchers?.length) {
          this.gridRowDataAccountingTransactions = result.Vouchers;
          this.rowCount = result.Vouchers.length;
          this.isGetAllVouchersCallComplete = true;
        } else {
          this.isGetAllVouchersCallComplete = false;
          this.toastrMessage.showWarning('No records found');
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastrMessage.showWarning('Failed to fetch vouchers.');
      },
    });
  }

  onGridReadyAccountingTransactions(params: any) {
    this.gridApiAccountingTransactions = params.api;
  }

  onFilterChanged(params: any) {
    this.rowCount = params.api?.getDisplayedRowCount();
  }
}
