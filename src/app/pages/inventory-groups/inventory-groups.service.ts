import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { GlobalService } from '../../utils/services/global.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class InventoryGroupsService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient, private globalService: GlobalService) {}

  private getCompanyId(companyId?: number): number {
    return companyId ?? this.globalService.getCompanyId() ?? 0;
  }

//   getAll(companyId?: number): Observable<any[]> {
//   const id = this.getCompanyId(companyId);

//   return this.http
//     .get<any>(`${environment.apiBaseUrl}inventoryGroup/getAll?companyId=${id}`)
//     .pipe(map((res) => res.groups || []));
// }

getAll(companyId?: number): Observable<any[]> {
  const id = this.getCompanyId(companyId);

  return this.http
    .get<any>(`${environment.apiBaseUrl}inventoryGroup/getAll?companyId=${id}`)
    .pipe(map((res) => res.groups || []));
}

  getGroupById(groupId: number, companyId?: number): Observable<any> {
    const id = this.getCompanyId(companyId);

    const params = new HttpParams()
      .set('companyId', id)
      .set('groupId', groupId);

    return this.http.get<any>(
      `${this.baseUrl}inventorygroup/showInventoryGroup`,
      {
        params,
      }
    );
  }

  saveGroup(data: any, companyId?: number): Observable<any> {
    const id = this.getCompanyId(companyId);

    let params = new HttpParams()
      .set('companyId', id)
      .set('groupName', data.groupName)
      .set('groupDesc', data.groupDesc)
      .set('parentId', data.parentId)
      .set('protected', data.protected ?? '0')
      .set('disabled', data.disabled ?? '0')
      .set('noofFields', data.fields?.length ?? 0);

    if (Array.isArray(data.fields)) {
      data.fields.forEach((field: string, index: number) => {
        params = params.set(`field${index + 1}`, field);
      });
    }

    return this.http.post(`${this.baseUrl}inventorygroup/save`, {}, { params });
  }

  updateGroup(data: any, companyId?: number): Observable<any> {
    const id = this.getCompanyId(companyId);

    let params = new HttpParams()
      .set('companyId', id)
      .set('groupId', data.groupId)
      .set('groupName', data.groupName)
      .set('groupDesc', data.groupDesc)
      .set('parentId', data.parentId)
      .set('protected', data.protected ?? '0')
      .set('disabled', data.disabled ?? '0')
      .set('noofFields', data.fields?.length ?? 0);

    if (Array.isArray(data.fields)) {
      data.fields.forEach((field: string, index: number) => {
        params = params.set(`field${index + 1}`, field);
      });
    }

    return this.http.put(
      `${this.baseUrl}inventorygroup/update`,
      {},
      { params }
    );
  }

  delete(groupId: number, companyId?: number): Observable<any> {
    const id = this.getCompanyId(companyId);

    const params = new HttpParams()
      .set('companyId', id)
      .set('groupId', groupId);

    return this.http.delete(`${this.baseUrl}inventorygroup/delete`, { params });
  }
}
