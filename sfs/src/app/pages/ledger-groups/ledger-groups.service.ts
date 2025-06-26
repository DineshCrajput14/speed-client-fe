import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { GlobalService } from '../../utils/services/global.service';

export interface LedgerGroup {
  LedgerGroupID: number;
  LedgerGroupName: string;
  ParentName?: string;
  Category?: string;
}

@Injectable({
  providedIn: 'root',
})
export class LedgerGroupsService {
  getParentGroups() {
    throw new Error('Method not implemented.');
  }
  private ledgerGroups: LedgerGroup[] = [];
  private idCounter = 3;
  private http: HttpClient;

  constructor(http: HttpClient, private globalservice: GlobalService) {
    this.http = http;
  }

  getAll(companyID: number): Observable<LedgerGroup[]> {
    return of(this.ledgerGroups);
  }

  add(group: LedgerGroup): Observable<any> {
    group.LedgerGroupID = this.idCounter++;
    this.ledgerGroups.push({ ...group });
    return of({ success: true });
  }

  update(group: LedgerGroup): Observable<any> {
    const idx = this.ledgerGroups.findIndex(
      (g) => g.LedgerGroupID === group.LedgerGroupID
    );
    if (idx > -1) this.ledgerGroups[idx] = { ...group };
    return of({ success: true });
  }

  delete(id: number): Observable<any> {
    this.ledgerGroups = this.ledgerGroups.filter((g) => g.LedgerGroupID !== id);
    return of({ success: true });
  }

  getAllFromApi(companyID: number) {
    return this.http.get<any>(
      `http://localhost:8800/api/ledgerGroup/getAll?companyID=${companyID}`

      // http://localhost:8800/api/ledgerGroup/getAll?companyID=2
    );
  }

  getLedgerCategories(companyID: number) {
    return this.http.get<any>(
      `http://localhost:8800/api/misc/getLedgerCategories?companyID=${companyID}`
      // 'http://localhost:8800/api/misc/getLedgerCategories?companyID=2'
    );
  }

  updateGroup(group: any, companyID: number) {
    const params = new URLSearchParams({
      companyID: String(companyID),
      Groupname: group.LedgerGroupName,
      groupdesc: group.LedgerGroupName,
      parentid: String(group.ParentID),
      CategoryID: String(group.CategoryID),
      Protected: '0',
    }).toString();

    return this.http.get(
      `http://localhost:8800/api/ledgerGroup/update?${params}`
    );
  }

  saveGroup(data: any, companyID: number) {
    let params = new HttpParams()
      .set('companyID', String(companyID))
      .set('Groupname', data.LedgerGroupName)
      .set('groupdesc', data.GroupDesc)
      .set('parentid', String(data.ParentID))
      .set('CategoryID', String(data.CategoryID))
      .set('Protected', '0');

    return this.http.post(
      'http://localhost:8800/api/ledgerGroup/save',
      {},
      { params }
    );
  }
}
