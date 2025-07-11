import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GlobalService {
  private companyID: number | null = null;
  constructor() {}

  setCompanyID(companyID: number) {
    this.companyID = companyID;
    localStorage.setItem('companyID', companyID.toString());
  }
  getCompanyID(): Number | null {
    const storedCompanyID = localStorage.getItem('companyID');
    return storedCompanyID ? parseInt(storedCompanyID, 10) : this.companyID;
  }

  clearCompanyID() {
    this.companyID = null;
    localStorage.removeItem('companyID');
  }
}
