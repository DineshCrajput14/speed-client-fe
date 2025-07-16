import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { GlobalService } from '../../utils/services/global.service';
import { environment } from '../../../environments/environment';

export interface LedgerGroup {
  LedgerGroupId: number;
  LedgerGroupName: string;
  ParentName: string;
  Category: string;
  Protected: number;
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

  getAll(companyId: number): Observable<LedgerGroup[]> {
    return this.http
      .get<any>(`${this.baseUrl}ledgerGroup/getAll?companyId=${companyId}`)
      .pipe(map((res) => res.Groups || []));
  }

  add(group: LedgerGroup): Observable<any> {
    group.LedgerGroupId = this.idCounter++;
    this.ledgerGroups.push({ ...group });
    return of({ success: true });
  }

  getGroupById(Id: number, companyId: number) {
    const params = new HttpParams()
      .set('companyId', companyId.toString())
      .set('GroupId', Id.toString());

    return this.http.get<any>(`${this.baseUrl}ledgerGroup/showledgerGroup`, {
      params,
    });
  }

  delete(Id: number, companyId: number) {
    const params = new HttpParams()
      .set('companyId', companyId.toString())
      .set('groupId', Id.toString());

    return this.http.delete<any>(`${this.baseUrl}ledgerGroup/delete`, {
      params,
    });
  }

  getAllFromApi(companyId: number) {
    return this.http.get<any>(
      `${this.baseUrl}ledgerGroup/getAll?companyId=${companyId}`
    );
  }

  getLedgerCategories(companyId: number) {
    return this.http.get<any>(
      `${this.baseUrl}misc/getLedgerCategories?companyId=${companyId}`
    );
  }

  updateGroup(group: any, companyId: number) {
    const params = new HttpParams()
      .set('companyId', companyId)
      .set('groupId', group.LedgerGroupId)
      .set('Groupname', group.LedgerGroupName)
      .set('groupdesc', group.GroupDesc || group.LedgerGroupName)
      .set('parentId', group.ParentId)
      .set('CategoryId', group.CategoryId)
      .set('Protected', group.Protected || '0');

    return this.http.put(`${this.baseUrl}ledgerGroup/update`, {}, { params });
  }

  saveGroup(data: any, companyId: number) {
    const params = new HttpParams()
      .set('companyId', String(companyId))
      .set('Groupname', data.LedgerGroupName)
      .set('groupdesc', data.GroupDesc)
      .set('parentId', String(data.ParentId))
      .set('CategoryId', String(data.CategoryId))
      .set('Protected', '0');

    return this.http.post(`${this.baseUrl}ledgerGroup/save`, {}, { params });
  }
}
