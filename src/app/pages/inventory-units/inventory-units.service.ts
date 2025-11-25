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


// export interface InventoryUQC {
//   inventoryUnitUQCId: number;
//   uqcName: string;
//   uqcNameEwayBill: string;
// }

export interface InventoryUQC {
  inventoryUnitUQCId: number; // EXACT match
  uqcName: string;
  uqcNameEwayBill: string;
}

export interface InventoryUnitCategory {
  unitCategoryId: number;
  unitCategory: string;
}


export interface InventoryUnitType {
  unitTypeId: number;
  unitType: string;
}



@Injectable({ providedIn: 'root' })
export class InventoryUnitService {
  private baseUrl = `${environment.apiBaseUrl}inventory`;

  constructor(private http: HttpClient, private globalService: GlobalService) {}

  saveInventoryUnit(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/saveInventoryUnits`, payload);
   
  }

  updateInventoryUnit(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/updateInventoryUnits`, payload);

  }

  // deleteInventoryUnit(payload: any): Observable<any> {
  //   // return this.http.delete(`${this.baseUrl}/deleteInventoryUnits`, payload);
  // }

  deleteInventoryUnit(companyId: number, unitId: number) {
  return this.http.delete(
    `${this.baseUrl}/deleteInventoryUnits?companyId=${companyId}&unitId=${unitId}`
  );
  // console.log(`${this.baseUrl}/deleteInventoryUnits?companyId=${companyId}&unitId=${unitId}`);
}


  getinventoryUnits(
      companyId: number
     
    ): Observable<{ units: InventoryUnits[] }> {
      return this.http.get<{ units: InventoryUnits[] }>(
        `${this.baseUrl}/getAllInventoryUnits?companyId=${companyId}`
      );
    }

getInventoryUnitById(
  companyId: number = this.globalService.getCompanyId() ?? 0,
  unitId: number
): Observable<InventoryUnits> {
  return this.http.get<InventoryUnits>(`${this.baseUrl}/getInventoryUnitById`, {
    params: { companyId: companyId.toString(), unitId: unitId.toString() },
  });
}


getAllInventoryUnitUQC(companyId: number) {
  return this.http.get<{ uqcs: InventoryUQC[] }>(`${this.baseUrl}/getAllInventoryUnitUQC`, {
    params: { companyId: companyId.toString() },
  });
}

getAllUnitCategory(companyId: number) {
  return this.http.get<{ UnitCategory: InventoryUnitCategory[] }>(
    `${this.baseUrl}/getAllUnitCategory`,
    {
      params: { companyId: companyId.toString() },
    }
  );
}

getAllUnitType(companyId: number){
  return this.http.get<{ unitTypes: InventoryUnitType[] }>(
    `${this.baseUrl}/getAllUnitType`,
    {
      params: { companyId: companyId.toString() },
    }
  );

}



}
