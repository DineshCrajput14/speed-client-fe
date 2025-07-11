import { Injectable } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ConfirmModalComponent } from '../../pages/common/confirm-modal/confirm-modal.component';

@Injectable({
  providedIn: 'root',
})
export class CancelService {
  constructor(private modalService: BsModalService) {}

  cancel(modal: BsModalRef) {
    const bsModalRef = this.modalService.show(ConfirmModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        message: 'Do you want to exit without saving your changes?',
      },
    });
    if (bsModalRef.content && bsModalRef.content.onClose) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (resultConfirm: boolean) => {
          if (resultConfirm) {
            bsModalRef.hide();
            modal.hide();
          }
          subscription.unsubscribe();
        },
      });
    }
  }
}
