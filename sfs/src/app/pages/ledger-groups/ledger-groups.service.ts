import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { GlobalService } from '../../utils/services/global.service';

export interface LedgerGroup {
  LedgerGroupID: number;
  LedgerGroupName: string;
  ParentName?: string;
  Category?: string;
  Protected?: number;
}

@Injectable({
  providedIn: 'root',
})
export class LedgerGroupsService {
  private ledgerGroups: LedgerGroup[] = [];
  private idCounter = 3;
  private http: HttpClient;

  constructor(http: HttpClient, private globalservice: GlobalService) {
    this.http = http;
  }

  // getAll(companyID: number): Observable<LedgerGroup[]> {
  //   return of(this.ledgerGroups);
  // }

  getAll(companyID: number): Observable<LedgerGroup[]> {
    return this.http
      .get<any>(
        `http://localhost:8800/api/ledgerGroup/getAll?companyID=${companyID}`
      )
      .pipe(map((res) => res.Groups || []));
  }
  add(group: LedgerGroup): Observable<any> {
    group.LedgerGroupID = this.idCounter++;
    this.ledgerGroups.push({ ...group });
    return of({ success: true });
  }
getGroupById(id: number, companyID: number) {
  return this.http.get<any>(`/api/ledger-groups/${companyID}/${id}`);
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
    const params = new HttpParams()
      .set('companyID', companyID)
      .set('groupID', group.LedgerGroupID)
      .set('Groupname', group.LedgerGroupName)
      .set('groupdesc', group.GroupDesc || group.LedgerGroupName)
      .set('parentid', group.ParentID)
      .set('CategoryID', group.CategoryID)
      .set('Protected', group.Protected || '0');

    return this.http.put('http://localhost:8800/api/ledgerGroup/update', {
      params,
    });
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
