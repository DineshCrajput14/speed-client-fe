import { Component, OnInit } from '@angular/core';
// import { AuthService } from "src/app/utils/services/auth.service";

@Component({
  selector: 'app-page-not-found',
  templateUrl: './page-not-found.component.html',
  styles: [],
})
export class PageNotFoundComponent implements OnInit {
  constructor() {
    const body = document.getElementsByTagName('body')[0];

    // if (localStorage.getItem("isSelectedTheme") === "dark") {
    //   this.authService.isDarkTheme = true;
    //   body.setAttribute("data-bs-theme", "dark");
    // } else if (localStorage.getItem("isSelectedTheme") === "light") {
    //   this.authService.isDarkTheme = false;
    //   body.setAttribute("data-bs-theme", "");
    // }
  }

  ngOnInit() {}
}
