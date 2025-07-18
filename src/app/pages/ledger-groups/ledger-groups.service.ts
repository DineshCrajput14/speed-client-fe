import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { GlobalService } from '../../utils/services/global.service';
import { environment } from '../../../environments/environment';

export interface LedgerGroup {
  ledgerGroupId: number;
  ledgerGroupName: string;
  parentName: string;
  category: string;
  protected: number;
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
      .pipe(map((res) => res.groups || []));
  }

  add(group: LedgerGroup): Observable<any> {
    group.ledgerGroupId = this.idCounter++;
    this.ledgerGroups.push({ ...group });
    return of({ success: true });
  }

  getGroupById(Id: number, companyId: number) {
    const params = new HttpParams()
      .set('companyId', companyId.toString())
      .set('groupId', Id.toString());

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

  getCategories(companyId: number) {
    return this.http.get<any>(
      `${this.baseUrl}misc/getLedgerCategories?companyId=${companyId}`
    );
  }

  updateGroup(group: any, companyId: number) {
    const params = new HttpParams()
      .set('companyId', String(companyId))
      .set('groupId', String(group.groupId))
      .set('groupName', group.groupName)
      .set('groupDesc', group.groupDesc || group.groupName)
      .set('parentId', String(group.parentId))
      .set('categoryId', String(group.categoryId))
      .set('protected', String(group.protected || '0'));

    return this.http.put(`${this.baseUrl}ledgerGroup/update`, {}, { params });
  }

  saveGroup(data: any, companyId: number) {
    const params = new HttpParams()
      .set('companyId', String(companyId))
      .set('groupName', data.groupName)
      .set('groupdesc', data.groupDesc)
      .set('parentId', String(data.parentId))
      .set('categoryId', String(data.categoryId))
      .set('protected', '0');

    return this.http.post(`${this.baseUrl}ledgerGroup/save`, {}, { params });
  }
}
