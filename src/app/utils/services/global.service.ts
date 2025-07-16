import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GlobalService {
  private companyId: number | null = null;
  constructor() {}

  setCompanyId(companyId: number) {
    this.companyId = companyId;
    localStorage.setItem('companyId', companyId.toString());
  }
  getCompanyId(): Number | null {
    const storedCompanyId = localStorage.getItem('companyId');
    return storedCompanyId ? parseInt(storedCompanyId, 10) : this.companyId;
  }

  clearCompanyId() {
    this.companyId = null;
    localStorage.removeItem('companyId');
  }
}
