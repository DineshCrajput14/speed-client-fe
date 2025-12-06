import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { GlobalService } from '../../utils/services/global.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class InventoryItemsService {
  [x: string]: any;
  private baseUrl = `${environment.apiBaseUrl}inventoryItems`;

  constructor(private http: HttpClient, private global: GlobalService) {}

  private getCompanyId() {
    return this.global.getCompanyId() ?? 0;
  }

  getAll(params?: any): Observable<any> {
    const companyId = this.getCompanyId();
    let query = `companyId=${companyId}`;

    if (params?.itemName) query += `&itemName=${params.itemName}`;
    if (params?.groupId) query += `&groupId=${params.groupId}`;

    return this.http.get(`${this.baseUrl}/getAll?${query}`);
  }

  getById(itemId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/get`, {
      params: {
        companyId: this.getCompanyId(),
        itemId,
      },
    });
  }

  saveItem(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/save`, {
      ...data,
      companyId: this.getCompanyId(),
    });
  }

  updateItem(data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/update`, {
      ...data,
      companyId: this.getCompanyId(),
    });
  }

  deleteItem(itemId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/delete`, {
      params: {
        companyId: this.getCompanyId(),
        itemId,
      },
    });
  }
}
