import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  HostListener,
  Input,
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
  ledgers: any[] = [];
  crDrList = ['Dr', 'Cr'];
  showTransactionNumber = true;

  search = {
    voucherTypeId: undefined as number | undefined,
    voucherSubtypeId: undefined as number | undefined,
    transactionDate: '',
    voucherNumber: undefined as string | undefined,
    remarks: undefined as string | undefined,
  };

  constructor(
    public bsModalRef: BsModalRef,
    private accountVoucherService: AccountVoucherService,
    private toastr: ToastrMessage,
    private errorHandler: ErrorHandlingService,
    private el: ElementRef
  ) {}

  ngOnInit() {
    if (this.formState === 'EDIT' && this.editVoucherId !== null) {
      this.initEditMode();
    } else {
      this.initNewMode();
    }
  }

  initEditMode() {
    this.loadVoucherTypes(() => {
      this.loadVoucherDetails(this.editVoucherId!);
    });
  }

  initNewMode() {
    this.loadVoucherTypes(() => {
      if (this.transactionTypes.length > 0) {
        this.search.voucherTypeId = this.transactionTypes[0].VoucherTypeId;
        this.loadVoucherSeries(this.search.voucherTypeId!, () => {
          if (this.transactionSubTypes.length > 0) {
            this.search.voucherSubtypeId =
              this.transactionSubTypes[0].voucherSeriesId;
          }
          this.loadLedgers(this.search.voucherTypeId!, () => {
            this.accountingTransactionDetails = [
              {
                crDr: 'Dr',
                 accountId: null,
                amount: undefined,
                remarks: '',
              },
            ];
            this.search.transactionDate = new Date()
              .toISOString()
              .substring(0, 10);
          });
        });
      }
    });
  }
getTotalDr(): number {
  return this.accountingTransactionDetails
    .filter(row => row.crDr === 'Dr')
    .reduce((sum, row) => sum + (Number(row.amountDr) || 0), 0);
}

getTotalCr(): number {
  return this.accountingTransactionDetails
    .filter(row => row.crDr === 'Cr')
    .reduce((sum, row) => sum + (Number(row.amountCr) || 0), 0);
}

  todayDate(): Date {
    return new Date();
  }

  loadLedgers(voucherTypeId: number, callback?: () => void) {
    this.accountVoucherService
      .loadLedgers(this.companyId, voucherTypeId, 2)
      .subscribe({
        next: (res: any) => {
          this.ledgers = res || [];
          if (callback) callback();
        },
        error: () => {
          this.toastr.showWarning('Failed to load ledgers.');
        },
      });
  }

  loadVoucherTypes(callback?: () => void) {
    this.accountVoucherService.getVoucherTypes(this.companyId).subscribe({
      next: (res: any) => {
        console.log('Voucher Types:', res.voucherType);
        this.transactionTypes = res.voucherType || [];
        if (callback) callback();
      },
      error: () => {
        this.toastr.showWarning('Failed to load voucher types.');
      },
    });
  }

  loadVoucherDetails(voucherId: number) {
    this.accountVoucherService
      .getVoucherDetails(this.companyId, voucherId)
      .subscribe({
        next: (response: any) => {
          const v = response.voucher;
          this.search.voucherTypeId = Number(v.voucherTypeId);
          this.search.transactionDate = v.voucherDate
            ? v.voucherDate.substring(0, 10)
            : '';
          this.search.voucherNumber = v.voucherNo;
          this.search.remarks = v.narration1;

          this.loadLedgers(this.search.voucherTypeId!, () => {
            this.loadVoucherSeries(this.search.voucherTypeId!, () => {
              const foundSeries = this.transactionSubTypes.find(
                (s: any) =>
                  Number(s.voucherSeriesId) === Number(v.voucherSeriesId)
              );
              this.search.voucherSubtypeId = foundSeries
                ? Number(foundSeries.voucherSeriesId)
                : this.transactionSubTypes[0]?.voucherSeriesId ?? undefined;
              this.accountingTransactionDetails = response.details.map(
                (txn: any) => {
                  const match = this.ledgers.find(
                    (l) => l.ledgerName === txn.ledgerName
                  );

                  return {
                    crDr: txn.acctType === 1 ? 'Dr' : 'Cr',
                    accountId: match ? match.ledgerId : null,
                    amountDr: txn.acctType === 1 ? Math.abs(txn.amount) : null,
                    amountCr: txn.acctType === 2 ? Math.abs(txn.amount) : null,
                    remarks: txn.shNarration,
                    trnTypeId: txn.trnTypeId || 1,
                  };
                }
              );
            });
          });
        },
        error: () => {
          this.toastr.showWarning('Failed to load voucher details.');
        },
      });
  }

  loadVoucherSeries(voucherTypeId: number, callback?: () => void) {
    this.accountVoucherService
      .getVoucherloadSeries(this.companyId, voucherTypeId)
      .subscribe({
        next: (seriesRes: any) => {
          this.transactionSubTypes = seriesRes.series || [];
          if (callback) callback();
        },
        error: () => {
          this.toastr.showWarning('Failed to fetch voucher series.');
        },
      });
  }
  onChangeType() {
    this.transactionSubTypes = [];
    this.search.voucherSubtypeId = undefined;
    if (this.search.voucherTypeId) {
      this.accountVoucherService
        .getVoucherloadSeries(this.companyId, this.search.voucherTypeId)
        .subscribe({
          next: (res: any) => {
            this.transactionSubTypes = res.series || [];
            if (this.transactionSubTypes.length > 0) {
              this.search.voucherSubtypeId =
                this.transactionSubTypes[0].voucherSeriesId;
            }
          },
          error: () => {
            this.toastr.showWarning('Failed to fetch voucher series.');
          },
        });
      this.loadLedgers(this.search.voucherTypeId);
    }
  }
  onChangeSubtype() {
    this.showTransactionNumber = false;
    this.search.voucherNumber = undefined;
    if (this.search.voucherSubtypeId) {
      this.accountVoucherService
        .getVoucherSeries(this.companyId, this.search.voucherSubtypeId)
        .subscribe({
          next: (result) => {
            if (result && result.voucherSeries?.length) {
              this.showTransactionNumber = true;
            } else {
              this.toastr.showWarning(
                'No voucher series found for the selected type.'
              );
            }
          },
          error: (error) => {
            this.errorHandler.errors(error);
          },
        });
    }
  }

  newAccountingTransactionRow() {
    this.accountingTransactionDetails.push({
      crDr: this.crDrList[0],
      accountId: this.ledgers?.length ? this.ledgers[0].ledgerId : null,
      amount: null,
      remarks: '',
      trnTypeId: 1,
    });
  }

  removeAccountingTransactionRow(item: any) {
    const index = this.accountingTransactionDetails.indexOf(item);
    if (index !== -1 && this.accountingTransactionDetails.length > 1) {
      this.accountingTransactionDetails.splice(index, 1);
    }
  }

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
    // if (!this.form || this.form.invalid) {
    //   this.scrollToFirstInvalidInputControl();
    //   return;
    // }
    let debitAmount = 0;
    let creditAmount = 0;
    let details: any[] = [];
    let nonZeroAmountValidationFlag = false;

    this.accountingTransactionDetails.forEach((element, idx) => {
      const amount =
        element.crDr === 'Dr'
          ? Number(element.amountDr || 0)
          : Number(element.amountCr || 0);

      if (!amount || amount < 1) {
        nonZeroAmountValidationFlag = true;
      }

      if (element.crDr === 'Dr') {
        debitAmount += amount;
      } else if (element.crDr === 'Cr') {
        creditAmount += amount;
      }

      details.push({
        ledgerNo: idx + 1,
        ledgerId: Number(element.accountId),
        amount: amount,
        acctType: element.crDr === 'Cr' ? 2 : 1,
        shNarration: element.remarks || '',
        trnTypeId: element.trnTypeId || 1,
        ledgerName:
          this.ledgers.find((l) => l.ledgerId === Number(element.accountId))
            ?.ledgerName || '',
      });
    });

    if (nonZeroAmountValidationFlag) {
      this.toastr.showWarning(
        'The amount should be greater than zero in all accounting transaction items.'
      );
      return;
    } else if (debitAmount !== creditAmount) {
      this.toastr.showWarning(
        'Debits and credits should always be equal to each other.'
      );
      return;
    }

    this.isLoading = true;

    const payload = {
      companyId: this.companyId,
      voucherId: this.formState === 'EDIT' ? this.editVoucherId : 0,
      Voucher: {
        seriesId: Number(this.search.voucherSubtypeId),
        voucherNo: this.search.voucherNumber,
        voucherDate: moment(this.search.transactionDate).format(
          'YYYY-MM-DDT00:00:00'
        ),
        voucherTypeId: Number(this.search.voucherTypeId),
        posted: false,
        deleted: false,
        narration1: this.search.remarks || '',
        narration2: '',
        salesmanId: null,
        auditTypeId: null,
        newUserId: null,
        newDate: moment().format('YYYY-MM-DDTHH:mm:ss'),
        editUserId: null,
        editDate: null,
        brokerId: null,
        voucherNoNum: null,
        deleteUserId: null,
        deleteDate: null,
        newAmount: debitAmount,
        oldAmount: 0,
        gstNatureId: null,
        vchecked: false,
      },
      details: details,
    };

    this.accountVoucherService.saveVoucher(payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.toastr.showSuccessMessage('Account Voucher Saved');
        this.onClose.next(true);
        this.bsModalRef.hide();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandler.errors(error);
      },
    });
  }

  // saveAccountVoucher(p0: boolean) {
  // if (!this.form || this.form.invalid) {
  //   this.scrollToFirstInvalidInputControl();
  //   return;
  // }

  //   let debitAmount = 0;
  //   let creditAmount = 0;
  //   let details: any[] = [];
  //   let nonZeroAmountValidationFlag = false;

  //   this.accountingTransactionDetails.forEach((element, idx) => {
  //     if (!element.amount || element.amount < 1) {
  //       nonZeroAmountValidationFlag = true;
  //     }
  //     if (element.crDr === 'Dr') {
  //       debitAmount += Number(element.amount);
  //     } else if (element.crDr === 'Cr') {
  //       creditAmount += Number(element.amount);
  //     }
  //   });
  //   details = this.accountingTransactionDetails.map((element, idx) => ({
  //     ledgerNo: idx + 1,
  //     ledgerId: Number(element.accountId),
  //     amount: Number(element.amount),
  //     acctType: element.crDr === 'Cr' ? 2 : 1,
  //     shNarration: element.remarks || '',
  //     trnTypeId: element.trnTypeId || 1,
  //     ledgerName:
  //       this.ledgers.find((l) => l.ledgerId === Number(element.accountId))
  //         ?.ledgerName || '',
  //   }));

  //   if (nonZeroAmountValidationFlag) {
  //     this.toastr.showWarning(
  //       'The amount should be greater than zero in all accounting transaction items.'
  //     );
  //     return;
  //   } else if (debitAmount !== creditAmount) {
  //     this.toastr.showWarning(
  //       'Debits and credits should always be equal to each other.'
  //     );
  //     return;
  //   }

  //   this.isLoading = true;

  //   const payload = {
  //     companyId: this.companyId,
  //     voucherId: this.formState === 'EDIT' ? this.editVoucherId : 0,
  //     Voucher: {
  //       seriesId: Number(this.search.voucherSubtypeId),
  //       voucherNo: this.search.voucherNumber,
  //       voucherDate: moment(this.search.transactionDate).format(
  //         'YYYY-MM-DDT00:00:00'
  //       ),
  //       voucherTypeId: Number(this.search.voucherTypeId),
  //       posted: false,
  //       deleted: false,
  //       narration1: this.search.remarks || '',
  //       narration2: '',
  //       salesmanId: null,
  //       auditTypeId: null,
  //       newUserId: null,
  //       newDate: moment().format('YYYY-MM-DDTHH:mm:ss'),
  //       editUserId: null,
  //       editDate: null,
  //       brokerId: null,
  //       voucherNoNum: null,
  //       deleteUserId: null,
  //       deleteDate: null,
  //       newAmount: debitAmount,
  //       oldAmount: 0,
  //       gstNatureId: null,
  //       vchecked: false,
  //     },
  //     details: details,
  //   };

  //   this.accountVoucherService.saveVoucher(payload).subscribe({
  //     next: () => {
  //       this.isLoading = false;
  //       this.toastr.showSuccessMessage('Voucher Saved');
  //       this.onClose.next(true);
  //       this.bsModalRef.hide();
  //     },
  //     error: (error) => {
  //       this.isLoading = false;
  //       this.errorHandler.errors(error);
  //     },
  //   });
  // }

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
