import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root',
})
export class ErrorHandlingService {
  constructor(private toastr: ToastrService) {}

  errors(error: any): void {
    if (!window.navigator.onLine) {
      this.toastr.warning('You are offline');
    } else if (error && error.message) {
      this.toastr.error(error.message);
    } else {
      this.toastr.error('An unknown error occurred');
    }
  }
}
