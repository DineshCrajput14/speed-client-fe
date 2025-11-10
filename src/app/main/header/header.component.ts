import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../utils/services/auth.service';
import { CommonModule } from '@angular/common';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ConfirmModalComponent } from '../../pages/common/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent {
  role: any;
  userProfilePictureUrl = '../../../assets/img/profile.jpg';
  userName = 'Admin';
  bsModalRef!: BsModalRef;

  constructor(
    public authService: AuthService,
    private router: Router,
    private modalService: BsModalService
  ) {}

  Logout() {
    const initialState = {
      message: 'Are you sure you want to logout?',
      isConfirm: false,
    };

    this.bsModalRef = this.modalService.show(ConfirmModalComponent, {
      initialState,
    });

    this.bsModalRef.content.onClose.subscribe((result: boolean) => {
      if (result) {
        this.authService.logout();
        this.router.navigate(['/login']);
      }
    });
  }
}
