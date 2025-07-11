import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { MainComponent } from './main/main.component';
import { LoginComponent } from './login/login.component';
import { AuthService } from './utils/services/auth.service';
import { AddCityComponent } from './pages/cities/add-city/add-city.component';
import { CitiesComponent } from './pages/cities/cities.component';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ RouterOutlet,MainComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Accounting Software';
  // constructor(public authService: AuthService) {} 
}
