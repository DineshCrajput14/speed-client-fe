import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { GlobalService } from '../../utils/services/global.service';
import { environment } from '../../../environments/environment';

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
  private baseUrl = environment.apiBaseUrl;

  constructor(http: HttpClient, private globalservice: GlobalService) {
    this.http = http;
  }

  getAll(companyID: number): Observable<LedgerGroup[]> {
    return this.http
      .get<any>(`${this.baseUrl}ledgerGroup/getAll?companyID=${companyID}`)
      .pipe(map((res) => res.Groups || []));
  }

  add(group: LedgerGroup): Observable<any> {
    group.LedgerGroupID = this.idCounter++;
    this.ledgerGroups.push({ ...group });
    return of({ success: true });
  }

  // getGroupById(id: number, companyID: number) {
  //   return this.http.get<any>(
  //     // `${this.baseUrl}ledger-groups/${companyID}/${id}`
  //     `${this.baseUrl}showledgerGroup/${companyID}/${id}`
  //   );
  // }

  getGroupById(id: number, companyID: number) {
  const params = new HttpParams()
    .set('companyID', companyID.toString())
    .set('GroupID', id.toString());

  return this.http.get<any>(
    `${this.baseUrl}ledgerGroup/showledgerGroup`,
    { params }
  );
}


  delete(id: number,companyID: number) {
    // This should ideally make an API call, not filter local array
    // return this.http.delete(`${this.baseUrl}ledgerGroup/delete/${id}`);

    const params = new HttpParams()
    .set('companyID', companyID.toString())
    .set('groupID', id.toString());

  return this.http.delete<any>(
    `${this.baseUrl}ledgerGroup/delete`,
    { params }
  );
  }

  getAllFromApi(companyID: number) {
    return this.http.get<any>(
      `${this.baseUrl}ledgerGroup/getAll?companyID=${companyID}`
    );
  }

  getLedgerCategories(companyID: number) {
    return this.http.get<any>(
      `${this.baseUrl}misc/getLedgerCategories?companyID=${companyID}`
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

    return this.http.put(`${this.baseUrl}ledgerGroup/update`, {}, { params });
  }

  saveGroup(data: any, companyID: number) {
    const params = new HttpParams()
      .set('companyID', String(companyID))
      .set('Groupname', data.LedgerGroupName)
      .set('groupdesc', data.GroupDesc)
      .set('parentid', String(data.ParentID))
      .set('CategoryID', String(data.CategoryID))
      .set('Protected', '0');

    return this.http.post(`${this.baseUrl}ledgerGroup/save`, {}, { params });
  }
}
