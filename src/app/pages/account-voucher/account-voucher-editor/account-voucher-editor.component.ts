import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  HostListener,
  Input,
  input,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { AccountVoucherService } from '../account-voucher.service';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { AgGridModule } from 'ag-grid-angular';
import { ToastrModule } from 'ngx-toastr';
import moment from 'moment';

@Component({
  selector: 'app-account-voucher-editor',
  templateUrl: './account-voucher-editor.component.html',
  standalone: true,
  imports: [
    FormsModule,
    AppIsLoadingComponent,
    AgGridModule,
    ToastrModule,
    CommonModule,
  ],
})
export class AccountVoucherEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;
  @Input() companyId: number = 0;
  @Input() editVoucherId: number | null = null;
  accountingTransactionDetails: any[] = [];
  isLoading = false;
  formState: 'NEW' | 'EDIT' = 'NEW';
  onClose = new Subject<boolean>();

  transactionTypes: any[] = [];
  transactionSubTypes: any[] = [];
  crDrList = ['Dr', 'Cr'];
  showTransactionNumber = true;

  search = {
    voucherTypeId: undefined as number | undefined,
    voucherSubtypeId: undefined as number | undefined,
    transactionDate: new Date(),
    voucherNumber: undefined as string | undefined,
    remarks: undefined as string | undefined,
  };
  toastrMessage: any;
  errorHandlingService: any;
  voucherService: any;

  constructor(
    public bsModalRef: BsModalRef,
    private accountVoucherService: AccountVoucherService,
    private toastr: ToastrMessage,
    private errorHandler: ErrorHandlingService,
    private el: ElementRef
  ) {}

  ngOnInit() {
    if (this.formState === 'EDIT' && this.editVoucherId) {
      this.accountVoucherForEdit(this.editVoucherId);

      this.accountVoucherTypes(() => {
        this.accountVoucherForEdit(this.editVoucherId!);
      });
    } else {
      this.newAccountingTransactionRow();
      this.search.transactionDate = this.todayDate();
    }
  }

  todayDate(): Date {
    return new Date();
  }

  accountVoucherTypes(callback?: () => void) {
    this.accountVoucherService.getVoucherTypes(this.companyId).subscribe({
      next: (res: any) => {
        this.transactionTypes = res.voucherType;

        if (this.formState !== 'EDIT') {
          this.search.voucherTypeId = this.transactionTypes[0]?.voucherTypeId;
          this.onChangeType();
        }

        if (callback) callback();
      },
      error: () => {
        this.toastrMessage.showWarning('Failed to load voucher types');
      },
    });
  }

  accountVoucherForEdit(voucherId: number): void {
    this.isLoading = true;

    this.accountVoucherService
      .getVoucherDetails(this.companyId, voucherId)
      .subscribe({
        next: (response: any) => {
          this.isLoading = false;
          console.log('Voucher Data:', response);

          const v = response.voucher;

          this.search.voucherTypeId = Number(v.voucherTypeId);
          this.search.transactionDate = v.voucherDate
            ? v.voucherDate.substring(0, 10)
            : '';

          this.search.voucherNumber = v.voucherNo;
          this.search.remarks = v.narration1;
          console.log('voucherTypeId', v.voucherTypeId);
          console.log('voucherDate', v.voucherDate);
          this.accountingTransactionDetails = response.details.map(
            (txn: any) => ({
              crDr: txn.acctType === 1 ? 'Dr' : 'Cr',
              accountId: txn.ledgerName,
              amount: Math.abs(txn.amount),
              remarks: txn.shNarration,
            })
          );
        },
        error: (err: any) => {
          this.isLoading = false;
          this.errorHandlingService.errors(err);
        },
      });
  }
  onChangeType() {
    this.transactionSubTypes = [];
    this.search.voucherSubtypeId = undefined;
  }

  onChangeSubtype() {
    this.showTransactionNumber = false;
    this.search.voucherNumber = undefined;

    if (this.search.voucherSubtypeId) {
      this.accountVoucherService
        .getVoucherSeries(2, this.search.voucherSubtypeId)
        .subscribe({
          next: (result) => {
            if (result && result.voucherSeries?.length) {
              this.showTransactionNumber = true;
            } else {
              this.toastrMessage.showWarning(
                'No voucher series found for the selected type.'
              );
            }
          },
          error: (error) => {
            this.errorHandlingService.errors(error);
          },
        });
    }
  }

  newAccountingTransactionRow() {
    this.accountingTransactionDetails.push({
      crDr: 'Dr',
      accountId: undefined,
      amount: undefined,
      remarks: '',
    });
  }

  // removeAccountingTransactionRow(row: any) {
  //   if (
  //     this.accountingTransactionDetails.length > 1 &&
  //     this.accountingTransactionDetails.includes(row)
  //   ) {
  //     this.accountingTransactionDetails =
  //       this.accountingTransactionDetails.filter((r) => r !== row);
  //   }
  // }
  removeAccountingTransactionRow(item: any) {
    const index = this.accountingTransactionDetails.indexOf(item);
    if (index !== -1 && this.accountingTransactionDetails.length > 1) {
      this.accountingTransactionDetails.splice(index, 1);
    }
  }

  // handleKeyDown(event: KeyboardEvent) {
  //   if (event.key === 'Tab' && this.transactionDatePicker) {
  //     this.transactionDatePicker.hide();
  //   }
  // }

  save() {
    this.saveAccountVoucher(true);
  }

  saveAndAddMore() {
    this.saveAccountVoucher(false);
  }

  markTouched(form: NgForm) {
    Object.values(form.controls).forEach((control) => {
      control?.markAsTouched();
    });
  }

  saveAccountVoucher(p0: boolean) {
    if (!this.form || this.form.invalid) {
      this.scrollToFirstInvalidInputControl();
      return;
    }
    let debitAmount = 0;
    let creditAmount = 0;
    let transactionAccounts: any[] = [];
    let nonZeroAmountValidationFlag = false;

    this.accountingTransactionDetails.forEach((element) => {
      if (!element.amount || element.amount < 1) {
        nonZeroAmountValidationFlag = true;
      }
      if (element.crDr === 'Dr') {
        debitAmount += Number(element.amount);
      } else if (element.crDr === 'Cr') {
        creditAmount += Number(element.amount);
      }
      transactionAccounts.push({
        accountId: element.accountId,
        amount: element.crDr === 'Cr' ? -element.amount : element.amount,
        remarks: element.remarks || '',
      });
    });

    if (nonZeroAmountValidationFlag) {
      this.toastrMessage.showWarning(
        'The amount should be greater than zero in all accounting transaction items.'
      );
      return;
    } else if (debitAmount !== creditAmount) {
      this.toastrMessage.showWarning(
        'Debits and credits should always be equal to each other.'
      );
      return;
    }

    this.isLoading = true;
    const params = {
      voucherTypeId: this.search.voucherTypeId,
      voucherSubtypeId: this.search.voucherSubtypeId,
      date: moment(this.search.transactionDate).format('YYYY-MM-DD'),
      numberValue: this.search.voucherNumber
        ? this.search.voucherNumber.toString()
        : undefined,
      remarks: this.search.remarks || '',
      transactionAccounts: transactionAccounts,
    };

    this.accountVoucherService.saveVoucher(params).subscribe({
      next: () => {
        this.isLoading = false;
        this.toastrMessage.showSuccessMessage('Voucher Saved');
        this.onClose.next(true);
        this.bsModalRef.hide();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandlingService.errors(error);
      },
    });
  }

  cancel() {
    if (this.isLoading) return;
    this.bsModalRef.hide();
  }

  scrollToFirstInvalidInputControl() {
    const invalidControl: HTMLElement =
      this.el.nativeElement.querySelector('form .ng-invalid');
    if (invalidControl) invalidControl.scrollIntoView({ behavior: 'smooth' });
  }

  @HostListener('document:keydown.escape', ['$event'])
  onKeyEscape(event: KeyboardEvent) {
    this.cancel();
  }
}
