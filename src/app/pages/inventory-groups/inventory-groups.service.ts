import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InventoryGroupsService {
  getGroupById(id: number, companyId: number) {
      throw new Error('Method not implemented.');
  }
  getCategories(companyId: number) {
      throw new Error('Method not implemented.');
  }
  getAllFromApi(companyId: number) {
      throw new Error('Method not implemented.');
  }
  private baseUrl = 'http://localhost:3000/inventorygroups';
  private saveUrl = 'http://localhost:8800/inventorygroups/save';

  constructor(private http: HttpClient) {}

  // ✅ Get all groups
  getAll(companyId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/getAll?companyId=${companyId}`);
  }

  // ✅ Save new group
  saveGroup(data: any): Observable<any> {
    const params = new URLSearchParams();
    params.set('companyId', data.companyId);
    params.set('groupName', data.groupName);
    params.set('groupDesc', data.groupDesc);
    params.set('parentId', data.parentId);
    params.set('protected', data.protected);
    params.set('disabled', data.disabled);
    params.set('noofFields', data.noofFields);

    // Add fields dynamically (field1, field2, etc.)
    data.fields.forEach((field: string, index: number) => {
      params.set(`field${index + 1}`, field);
    });

    return this.http.post(`${this.saveUrl}?${params.toString()}`, {});
  }

  // ✅ Update group
  updateGroup(data: any): Observable<any> {
    const params = new URLSearchParams();
    params.set('companyId', data.companyId);
    params.set('groupId', data.groupId);
    params.set('groupName', data.groupName);
    params.set('groupDesc', data.groupDesc);
    params.set('parentId', data.parentId);
    params.set('protected', data.protected);
    params.set('disabled', data.disabled);
    params.set('noofFields', data.noofFields);

    data.fields.forEach((field: string, index: number) => {
      params.set(`field${index + 1}`, field);
    });

    return this.http.put(`${this.baseUrl}/update?${params.toString()}`, {});
  }

  // ✅ Delete group
  deleteGroup(companyId: number, groupId: number): Observable<any> {
    return this.http.delete(
      `${this.baseUrl}/delete?companyId=${companyId}&groupId=${groupId}`
    );
  }
}
