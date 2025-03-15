import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GlobalService {
  private companyID: number | null = null;
  constructor() { }


  // Set the companyID globally
  setCompanyID(companyID: number) {
    this.companyID = companyID;
    localStorage.setItem('companyID', companyID.toString()); // Save for persistence
  }

  // get the companyid from local storage
  getCompanyID(): Number | null {
    const storedCompanyID = localStorage.getItem('companyID');
    return storedCompanyID ? parseInt(storedCompanyID, 10) : this.companyID;
  }

  //empty companyid or clear companyid
  clearCompanyID() {
    this.companyID = null;
    localStorage.removeItem('companyID')
  }

}
