import { ToastrService, IndividualConfig } from 'ngx-toastr';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ToastrMessage {
  showWarningMessage(arg0: string) {
    throw new Error('Method not implemented.');
  }
  options?: IndividualConfig;

  constructor(private toastr: ToastrService) {}

  showSuccess() {
    this.toastr.success('Successful');
  }

  showSuccessMessage(message: string) {
    this.toastr.success(message);
  }
  
  showWarning(message: string) {
    this.toastr.warning(message);
  }

  showError() {
    this.toastr.error('Something went wrong. Please try again.');
  }

  showErrorMessage(message: string) {
    this.toastr.error(message);
  }

    showTimeOutLogOut(message: string) {
    this.toastr.info(message, " ", {
      positionClass: "toast-top-full-width",
      disableTimeOut: true,
    });
  }
  // showTimeOutLogOut(message: string) {
  //   this.toastr.info(message, ' ', {
  //     positionClass: 'toast-top-left',
  //     disableTimeOut: true,
  //   });
  // }

  showOfflineMessage() {
    this.toastr.error(
      'Please check your internet connection and reload this page.'
    );
  }

  removeToastr() {
    this.toastr.clear();
  }
}
