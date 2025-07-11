import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../utils/services/auth.service';
@Component({
  selector: 'app-top-navigation',
  standalone: true,
  imports: [RouterLink, CommonModule, RouterLinkActive],
  templateUrl: './top-navigation.component.html',
  styleUrls: ['./top-navigation.component.css'],
})
export class TopNavigationComponent {
  hideMenuBar() {
    throw new Error('Method not implemented.');
  }
  role: any;
  userName: string = '';
  constructor(public authService: AuthService) { }
  ngOnInit(): void { }

}
