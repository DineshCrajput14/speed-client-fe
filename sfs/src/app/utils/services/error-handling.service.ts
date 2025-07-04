import { Injectable } from "@angular/core";
import { ToastrMessage } from "./toastrmessage.service";

@Injectable({
  providedIn: "root",
})
export class ErrorHandlingService {
  constructor(private toastrMessage: ToastrMessage) {}

errors(error: any) {
    if (!window.navigator.onLine) {
      return this.toastrMessage.showOfflineMessage();
    }
    if (error && error.message) {
      return this.toastrMessage.showErrorMessage(error.message);
    }
    this.toastrMessage.showError();
  }
}
