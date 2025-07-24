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
  voucherTypes: any[] = [];
  isLoading: boolean = false;

details: any[] = [];

// isLoading: boolean = false;
companyId: number = 2; // Replace with dynamic ID if needed
// search = {
//   voucherTypeId: null
// };
  search = {
    fromDate: new Date(),
    toDate: new Date(),
    voucherTypeId: undefined as number | undefined,
    voucherNumber: undefined as string | undefined,
    voucherSeriesId: undefined as number | undefined,
  };

  isGetAllVouchersCallComplete: boolean = false;

 gridColumnDefsLedgerDetails: any[] = [
  {
    headerName: 'Sr. No.',
    valueGetter: 'node.rowIndex + 1',
    width: 100,
  },
  {
    headerName: 'Ledger Name',
    field: 'ledgerName',
    width: 200,
    sortable: true,
    filter: true,
  },
  {
    headerName: 'Debit',
    width: 180,
    type: 'rightAligned',
    valueGetter: (params: any) => {
      return params.data.acctType === 1 ? params.data.amount : 0;
    },
    valueFormatter: (params: any) => {
      return params.value ? params.value.toFixed(2) : '0.00';
    },
  },
  {
    headerName: 'Credit',
    width: 180,
    type: 'rightAligned',
    valueGetter: (params: any) => {
      return params.data.acctType === 2 ? params.data.amount : 0;
    },
    valueFormatter: (params: any) => {
      return params.value ? params.value.toFixed(2) : '0.00';
    },
  },
];

  gridColumnDefsAccountingTransactions: any[] = [
    {
      headerName: 'Voucher Date',
      field: 'voucherDate',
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
      field: 'voucherNo',
      width: 150,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
    },
    {
      headerName: 'Amount',
      field: 'newAmount',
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
      field: 'voucherType',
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
      field: 'narration1',
      width: 180,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
    },
  ];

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
      if (result?.voucherType?.length) {
        this.voucherTypes = result.voucherType;
        this.search.voucherTypeId = this.voucherTypes[0].VoucherTypeId;
        this.getAllVouchers(); // You can define this method to load vouchers in a list/grid
      }
      this.isLoading = false;
    },
    error: () => {
      this.isLoading = false;
      this.toastrMessage.showWarning('Failed to fetch voucher types.');
    },
  });
}

onVoucherClicked(event: any) {
  const voucherId = event.data?.voucherId;
  if (voucherId) {
    this.getVoucherDetails(voucherId);
  } else {
    this.toastrMessage.showWarning('Voucher ID not found.');
  }
}


getVoucherDetails(voucherId: number) {
  this.accountVoucherService.getVoucherDetails(this.companyId, voucherId).subscribe({
    next: (response: any) => {
      this.details = response?.details ?? [];

      this.gridRowDataLedgerDetails = this.details.map((item: any) => ({
        ledgerName: item.ledgerName,
        debit: item.acctType === 1 ? item.amount : 0,
        credit: item.acctType === 2 ? item.amount : 0,
        narration: item.shNarration
      }));
console.log("Voucher details:", this.gridRowDataLedgerDetails); 
      this.rowCount = this.gridRowDataLedgerDetails.length;
    },
    error: (err) => {
      this.toastrMessage.showWarning('Failed to load voucher details.');
      console.error('Error fetching voucher details:', err);
    }
  });
}

  onVoucherTypeChange(voucherTypeId: any) {
    const parsedId = Number(voucherTypeId);

    if (!parsedId || isNaN(parsedId)) {
      return;
    }

    this.voucherSeriesList = [];
    this.search.voucherSeriesId = undefined;

    this.accountVoucherService.getVoucherSeries(2, parsedId).subscribe({
      next: (result) => {
        if (result?.voucherSeries?.length) {
          this.voucherSeriesList = result.voucherSeries;
          if (result.voucherSeries.length === 1) {
            this.search.voucherSeriesId =
              result.voucherSeries[0].voucherSeriesId;
          }
        }
        this.getAllVouchers();
      },
      error: (error) => {
        this.toastrMessage.showWarning('Failed to fetch voucher series.');
      },
    });
  }

  getAllVouchers() {
    // if (!this.search.voucherTypeId) {
    //   this.toastrMessage.showWarning('Please select a voucher type.');
    //   return;
    // }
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
      companyId: 2,
      voucherTypeId: this.search.voucherTypeId,
      fromDate: moment(this.search.fromDate).format('YYYY-MM-DD'),
      toDate: moment(this.search.toDate).format('YYYY-MM-DD'),
    };
    if (this.search.voucherNumber) {
      params.voucherNumber = this.search.voucherNumber;
    }

    this.accountVoucherService.getAllVouchers(params).subscribe({
      next: (result) => {
        if (result && result.Vouchers?.length) {
          // Make sure each row has voucherTypeId field
          this.gridRowDataAccountingTransactions = result.Vouchers.map(
            (v: any) => ({
              ...v,
              voucherTypeId: v.voucherTypeId || v.VoucherTypeId, // normalize field
            })
          );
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
