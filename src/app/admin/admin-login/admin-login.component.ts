import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css'],
})
export class AdminLoginComponent {
  company = {
    companyName: '',
    printName: '',
    address1: '',
    city: '',
    state: '',
    startDate: '',
    serviceDateUpto: '',
    countryId: 1,
    isActive: true,
    businessTypeId: 1,
  };
}
