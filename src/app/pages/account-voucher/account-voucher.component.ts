import { Component, Input, OnInit } from '@angular/core';
import { AccountVoucherService } from './account-voucher.service';
import { CommonModule } from '@angular/common';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';
import { NoRecordFoundImageComponent } from '../common/no-record-found-image.component';
import { AppIsLoadingComponent } from '../common/app-is-loading.component';
import { AgGridModule } from 'ag-grid-angular';
import { FormsModule } from '@angular/forms';
import { ToastrModule } from 'ngx-toastr';
import moment from 'moment';
import { EditDeleteRendererComponent } from '../common/renderer/edit-delete-rendered.component';
import { AccountVoucherEditorComponent } from './account-voucher-editor/account-voucher-editor.component';
import { BsModalService } from 'ngx-bootstrap/modal';
import { DeleteModalComponent } from '../common/delete-modal/delete-modal.component';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';

@Component({
  selector: 'app-account-voucher',
  templateUrl: './account-voucher.component.html',
  imports: [
    CommonModule,
    FormsModule,
    NoRecordFoundImageComponent,
    AppIsLoadingComponent,
    AgGridModule,
    BsDatepickerModule,
    ToastrModule,
  ],
  standalone: true,
})
export class AccountVoucherComponent implements OnInit {
  gridApiAccountingTransactions: any;
  gridApiDataLedgerDetails: any;
  voucherSeries: any[] = [];
  gridRowDataAccountingTransactions: {
    voucherId?: number;
    [key: string]: any;
  }[] = [];
  gridRowDataLedgerDetails: any[] = [];
  voucherSeriesList: any[] = [];
  rowCount: number = 0;
  voucherTypes: any[] = [];
  rowCountAccountingTransactions: number = 0;
  rowCountLedgerDetails: number = 0;

  isLoading: boolean = false;
  details: any[] = [];

  companyId: number = 2;

  today: string = moment().format('YYYY-MM-DD');

  search = {
    fromDate: '',
    toDate: '',
    voucherTypeId: undefined as number | undefined,
    voucherNumber: undefined as string | undefined,
    voucherSeriesId: undefined as number | undefined,
  };

  isGetAllVouchersCallComplete: boolean = false;

  gridColumnDefsLedgerDetails: any[] = [
    {
      headerName: 'Sr. No.',
      valueGetter: (params: any) =>
        params.node ? params.node.rowIndex + 1 : '',
      width: 100,
    },
    {
      headerName: 'Ledger Name',
      field: 'ledgerName',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Debit',
      field: 'debit',
      width: 150,
      type: 'rightAligned',
      valueFormatter: (params: any) =>
        params.value ? params.value.toFixed(2) : '0.00',
    },
    {
      headerName: 'Credit',
      field: 'credit',
      width: 150,
      type: 'rightAligned',
      valueFormatter: (params: any) =>
        params.value ? params.value.toFixed(2) : '0.00',
    },
    {
      headerName: 'Narration',
      field: 'narration',
      width: 150,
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
      valueFormatter: (params: any) =>
        params.value ? moment(params.value).format('DD-MM-YYYY') : '',
    },
    {
      headerName: 'Voucher No',
      field: 'voucherNo',
      width: 120,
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
      valueFormatter: (params: any) =>
        params.value ? params.value.toFixed(2) : '',
    },
    {
      headerName: 'Voucher',
      field: 'voucherTypeId',
      width: 100,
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
      headerName: 'Action',
      field: 'Action',
      width: 200,
      cellRenderer: EditDeleteRendererComponent,
      cellRendererParams: {
        onEdit: this.editAccountVoucherModal.bind(this),
        onDelete: this.deleteAccountVoucherModal.bind(this),
      },
    },
  ];

  constructor(
    private accountVoucherService: AccountVoucherService,
    private toastrMessage: ToastrMessage,
    private errorHandlingService: ErrorHandlingService,
    private modalService: BsModalService
  ) {}

  ngOnInit() {
    this.search.fromDate = this.today;
    this.search.toDate = this.today;
    this.loadVoucherTypes();
  }

  getVoucherTypes() {
    this.isLoading = true;
    this.accountVoucherService.getVoucherTypes().subscribe({
      next: (result) => {
        if (result?.voucherType?.length) {
          this.voucherTypes = result.voucherType;
          this.search.voucherTypeId = this.voucherTypes[0].VoucherTypeId;
          this.getAllVouchers();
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
    this.rowCount = 0;
    this.gridRowDataLedgerDetails = [];

    this.accountVoucherService
      .getVoucherDetails(this.companyId, voucherId)
      .subscribe({
        next: (response: any) => {
          this.details = response?.details ?? [];

          this.gridRowDataLedgerDetails = this.details.map((item: any) => ({
            ledgerName: item.ledgerName,
            debit: item.acctType === 2 ? item.amount : 0,
            credit: item.acctType === 1 ? item.amount : 0,
            narration: item.shNarration,
          }));

          this.rowCount = this.gridRowDataLedgerDetails.length;
        },
        error: (err) => {
          this.toastrMessage.showWarning('Failed to load voucher details.');
          console.error('Error fetching voucher details:', err);
        },
      });
  }
  loadVoucherTypes() {
    this.accountVoucherService.getVoucherTypes().subscribe({
      next: (result) => {
        if (result?.voucherType?.length) {
          this.voucherTypes = result.voucherType;
          this.search.voucherTypeId = this.voucherTypes[0].VoucherTypeId;
          if (typeof this.search.voucherTypeId === 'number') {
            this.loadVoucherSeries(this.search.voucherTypeId);
          }
        }
      },
      error: () => {
        this.toastrMessage.showWarning('Failed to fetch voucher types.');
      },
    });
  }

  loadVoucherSeries(voucherTypeId: number) {
    if (typeof voucherTypeId !== 'number') return;
    this.voucherSeriesList = [];
    this.search.voucherSeriesId = undefined;

    this.accountVoucherService
      .getVoucherloadSeries(this.companyId, voucherTypeId)
      .subscribe({
        next: (res: any) => {
          console.log('Voucher Series API Response:', res);
          this.voucherSeriesList = res.series || [];
          if (this.voucherSeriesList.length >= 1) {
            this.search.voucherSeriesId =
              this.voucherSeriesList[0].voucherSeriesId;
          }
        },
        error: () => {
          this.toastrMessage.showWarning('Failed to fetch voucher series.');
        },
      });
  }
  // onVoucherTypeChange(voucherTypeId: any) {
  //   const parsedId = Number(voucherTypeId);
  //   if (!parsedId || isNaN(parsedId)) return;

  //   this.voucherSeriesList = [];
  //   this.search.voucherSeriesId = undefined;

  //   this.accountVoucherService
  //     .getVoucherSeries(this.companyId, parsedId)
  //     .subscribe({
  //       next: (result) => {
  //         if (result?.voucherSeries?.length) {
  //           this.voucherSeriesList = result.voucherSeries;
  //           if (result.voucherSeries.length === 1) {
  //             this.search.voucherSeriesId =
  //               result.voucherSeries[0].voucherSeriesId;
  //           }
  //         }
  //         this.getAllVouchers();
  //       },
  //       error: () => {
  //         this.toastrMessage.showWarning('Failed to fetch voucher series.');
  //       },
  //     });
  // }

  getAllVouchers() {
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
      companyId: this.companyId,
      voucherTypeId: this.search.voucherTypeId,
      fromDate: this.search.fromDate,
      toDate: this.search.toDate,
    };

    if (this.search.voucherNumber) {
      params.voucherNumber = this.search.voucherNumber;
    }

    this.accountVoucherService.getAllVouchers(params).subscribe({
      next: (result) => {
        if (result?.Vouchers?.length) {
          this.gridRowDataAccountingTransactions = result.Vouchers.map(
            (v: any) => ({
              ...v,
              voucherTypeId: v.voucherTypeId || v.VoucherTypeId,
            })
          );
          this.rowCountAccountingTransactions = result.Vouchers.length;
          this.isGetAllVouchersCallComplete = true;

          // **Auto select first voucher**
          const firstVoucher = this.gridRowDataAccountingTransactions[0];
          if (firstVoucher?.voucherId) {
            this.getVoucherDetails(firstVoucher.voucherId);
          } else {
            this.gridRowDataLedgerDetails = [];
          }
        } else {
          this.isGetAllVouchersCallComplete = false;
          this.gridRowDataLedgerDetails = [];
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

  newAccountVoucherModal() {
    const bsModalRef = this.modalService.show(AccountVoucherEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-xl',
      initialState: {
        formState: 'NEW',
        companyId: 2,
      },
    });

    if (bsModalRef.content?.onClose) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) this.getAllVouchers();
          subscription.unsubscribe();
        },
      });
    }
  }

  editAccountVoucherModal(data: any) {
    const bsModalRef = this.modalService.show(AccountVoucherEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-xl',
      initialState: {
        formState: 'EDIT',
        companyId: this.companyId,
        editVoucherId: data.voucherId,
      },
    });

    if (bsModalRef.content?.onClose) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) this.getAllVouchers();
          subscription.unsubscribe();
        },
      });
    }
  }

  deleteAccountVoucherModal(data: any) {
    const bsModalRef = this.modalService.show(DeleteModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        message: `Do you want to delete this voucher?`,
      },
    });

    bsModalRef.content?.onClose?.subscribe({
      next: (confirm: boolean) => {
        if (confirm) {
          this.accountVoucherService
            .deleteVoucher(data.voucherId, this.companyId)
            .subscribe({
              next: () => {
                this.toastrMessage.showSuccessMessage('Voucher Deleted');
                this.getAllVouchers();
              },
              error: (error) => {
                this.errorHandlingService.errors(error);
              },
            });
        }
      },
    });
  }

onGridReadyAccountingTransactions(params: any) {
  this.gridApiAccountingTransactions = params.api;
  // REMOVE this line:
  // this.rowCountAccountingTransactions = params.api.getDisplayedRowCount();
}

 onLedgerGridReady(params: any) {
  this.gridApiDataLedgerDetails = params.api;
  // REMOVE this line:
  // this.rowCountLedgerDetails = params.api.getDisplayedRowCount();
}

  onFilterChanged(params: any) {
    // if (params.api === this.gridApiAccountingTransactions) {
    //   this.rowCountAccountingTransactions = params.api.getDisplayedRowCount();
    // } else if (params.api === this.gridApiDataLedgerDetails) {
    //   this.rowCountLedgerDetails = params.api.getDisplayedRowCount();
    // }
  }
}
