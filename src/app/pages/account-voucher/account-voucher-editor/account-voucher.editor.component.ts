import {
  Component,
  OnInit,
  HostListener,
  ViewChild,
  ElementRef,
  ViewEncapsulation,
} from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { NgForm } from '@angular/forms';
import { AccountVoucherService } from '../account-voucher.service';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import moment from 'moment';

@Component({
  selector: 'app-account-voucher-editor',
  templateUrl: './account-voucher.editor.component.html',
  styleUrls: ['./account-voucher.editor.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class AccountVoucherEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;
  @ViewChild('transactionDatePicker') transactionDatePicker: any;
  accountingTransactionDetails: any[] = [];
  isLoading: boolean = false;
  formState: string = '';
  onClose = new Subject<boolean>();
  crDrList = ['Dr', 'Cr'];
  accounts: any[] = [];
  transactionTypes: any[] = [];
  transactionSubTypes: any[] = [];
  showTransactionNumber: boolean = false;
  noAccountRecordsFound: boolean = false;

  search = {
    voucherTypeId: undefined as number | undefined,
    voucherSubtypeId: undefined as number | undefined,
    transactionDate: new Date(),
    voucherNumber: undefined as number | undefined,
    remarks: undefined as string | undefined,
  };

  constructor(
    public bsModalRef: BsModalRef,
    private toastrMessage: ToastrMessage,
    private errorHandlingService: ErrorHandlingService,
    private accountVoucherService: AccountVoucherService,
    private el: ElementRef
  ) {}

  ngOnInit() {
    // this.getVoucherTypes();
    this.newAccountingTransactionRow();
  }

  // getVoucherTypes() {
  //   this.isLoading = true;
  //   this.accountVoucherService.getVoucherTypes().subscribe({
  //     next: (result) => {
  //       if (result && result.voucherType?.length) {
  //         this.transactionTypes = result.voucherType;
  //       }
  //       this.isLoading = false;
  //     },
  //     error: (error) => {
  //       this.isLoading = false;
  //       this.errorHandlingService.errors(error);
  //     },
  //   });
  // }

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
      amount: undefined,
      accountId: undefined,
      remarks: '',
    });
  }

  removeAccountingTransactionRow(item: any) {
    const index = this.accountingTransactionDetails.indexOf(item);
    if (index !== -1 && this.accountingTransactionDetails.length > 1) {
      this.accountingTransactionDetails.splice(index, 1);
    }
  }

  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Tab' && this.transactionDatePicker) {
      this.transactionDatePicker.hide();
    }
  }

  save() {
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

  scrollToFirstInvalidInputControl() {
    const firstInvalidControl: HTMLElement =
      this.el.nativeElement.querySelector('form .ng-invalid');
    if (firstInvalidControl) {
      firstInvalidControl.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onKeyEscape() {
    this.cancel();
  }

  cancel() {
    if (this.isLoading) {
      return;
    }
    this.bsModalRef.hide();
  }
}
