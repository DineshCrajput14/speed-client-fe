import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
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
  constructor() {}
  ngOnInit(): void {}
}
