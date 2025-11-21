import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GlobalService } from '../../utils/services/global.service';

export interface InventoryUnits {
  unitId: number;
  unitName: string;
  decimals: number;
  unitType: string;
  unitTypeId: number;
  parentQnty: number;
  parentUnit: string;
  parentUnitId: number;
  category: string;
  categoryId: number;
  [key: string]: any;
}

@Injectable({ providedIn: 'root' })
export class InventoryUnitService {
  private baseUrl = `${environment.apiBaseUrl}inventory`;

  constructor(private http: HttpClient, private globalService: GlobalService) {}

  saveInventoryUnit(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/saveInventoryUnits`, payload);
  }

  updateInventoryUnit(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/updateInventoryUnits`, payload);
  }

  deleteInventoryUnit(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/delete`, payload);
  }

  getinventoryUnits(
      companyId: number,
      unitId: number
    ): Observable<{ units: InventoryUnits[] }> {
      return this.http.get<{ units: InventoryUnits[] }>(
        `${this.baseUrl}/getAllInventoryUnits?companyId=${companyId}`
      );
    }
}
