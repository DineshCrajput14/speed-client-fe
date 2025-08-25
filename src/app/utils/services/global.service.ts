import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GlobalService {
  private companyId: number | null = null;
  private countryId: number | null = null;

  constructor() {}

  setCompanyDetails(companyId: number, countryId: number) {
    this.companyId = companyId;
    this.countryId = countryId;
    localStorage.setItem('companyId', companyId.toString());
    localStorage.setItem('countryId', countryId.toString());
  }

  getCompanyId(): number | null {
    const storedCompanyId = localStorage.getItem('companyId');
    return storedCompanyId ? parseInt(storedCompanyId, 10) : this.companyId;
  }

  getCountryId(): number | null {
    const storedCountryId = localStorage.getItem('countryId');
    return storedCountryId ? parseInt(storedCountryId, 10) : this.countryId;
  }

  clearCompanyDetails() {
    this.companyId = null;
    this.countryId = null;
    localStorage.removeItem('companyId');
    localStorage.removeItem('countryId');
  }
}
