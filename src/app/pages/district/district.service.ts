import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GlobalService } from '../../utils/services/global.service';

export interface District {
  districtId: number;
  districtName: string;
  stateId: number;
  stateName?: string;
  [key: string]: any;
}

@Injectable({ providedIn: 'root' })
export class DistrictsService {
  private baseUrl = `${environment.apiBaseUrl}misc`;

  constructor(private http: HttpClient, private globalService: GlobalService) {}

  saveDistrict(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/saveDistrict`, payload);
  }

  updateDistrict(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/updateDistrict`, payload);
  }

  deleteDistrict(id: number): Observable<any> {
    return this.http.delete(
      `${
        this.baseUrl
      }/deleteDistrict?districtId=${id}&companyId=${this.globalService.getCompanyId()}`
    );
  }
  getDistrictById(companyId: number, districtId: number) {
    const params = {
      companyId: companyId.toString(),
      districtId: districtId.toString(),
    };
    return this.http.get<any>(`${this.baseUrl}/getDistrictById`, { params });
  }
  getDistricts(
    companyId: number,
    stateId: number
  ): Observable<{ district: District[] }> {
    return this.http.get<{ district: District[] }>(
      `${this.baseUrl}/getDistrict?companyId=${companyId}&stateId=${stateId}`
    );
  }
}
