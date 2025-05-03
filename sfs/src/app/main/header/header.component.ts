import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../utils/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink,CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  role: any;
  userProfilePictureUrl = '../../../assets/img/profile.jpg';
  userName = 'Nitesh';
  constructor(public authService: AuthService, private router: Router) { }
  Logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
