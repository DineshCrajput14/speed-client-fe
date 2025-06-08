import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface LedgerGroup {
  LedgerGroupID: number;
  LedgerGroupName: string;
  ParentName?: string;
  Category?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LedgerGroupsService {
  private ledgerGroups: LedgerGroup[] = [
    { LedgerGroupID: 1, LedgerGroupName: 'Assets', ParentName: '', Category: 'Balance Sheet' },
    { LedgerGroupID: 2, LedgerGroupName: 'Liabilities', ParentName: '', Category: 'Balance Sheet' }
  ];
  private idCounter = 3;

  getAll(companyID: number): Observable<LedgerGroup[]> {
    // Demo: ignore companyID
    return of(this.ledgerGroups);
  }

  add(group: LedgerGroup): Observable<any> {
    group.LedgerGroupID = this.idCounter++;
    this.ledgerGroups.push({ ...group });
    return of({ success: true });
  }

  update(group: LedgerGroup): Observable<any> {
    const idx = this.ledgerGroups.findIndex(g => g.LedgerGroupID === group.LedgerGroupID);
    if (idx > -1) this.ledgerGroups[idx] = { ...group };
    return of({ success: true });
  }

  delete(id: number): Observable<any> {
    this.ledgerGroups = this.ledgerGroups.filter(g => g.LedgerGroupID !== id);
    return of({ success: true });
  }
}
