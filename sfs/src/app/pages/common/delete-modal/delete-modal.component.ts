import {
  Component,
  OnInit,
  Renderer2,
  OnDestroy,
  HostListener,
} from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-delete-modal',
  templateUrl: './delete-modal.component.html',
  standalone: true,
  imports: [CommonModule],
})
export class DeleteModalComponent implements OnInit, OnDestroy {
  onClose = new Subject<boolean>();
  isConfirm = false;
  message = '';
  name = '';

  constructor(
    public bsModalRef: BsModalRef,
    private toastrMessage: ToastrMessage,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    const modalCount = document.getElementsByClassName('modal').length;
    if (modalCount > (this.isConfirm ? 1 : 0)) {
      this.renderer.addClass(document.body, 'modal-open');
    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent): void {
    switch (event.code) {
      case 'Enter':
      case 'KeyY':
        this.confirm();
        break;
      case 'Escape':
      case 'KeyQ':
        this.decline();
        break;
    }
  }

  decline(): void {
    this.isConfirm = false;
    this.onClose.next(false);
    this.bsModalRef.hide();
  }

  confirm(): void {
    if (!navigator.onLine) {
      this.toastrMessage.showOfflineMessage();
    }
    this.isConfirm = true;
    this.onClose.next(true);
    this.bsModalRef.hide();
  }
}
