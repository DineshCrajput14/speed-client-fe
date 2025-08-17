// import { Injectable } from "@angular/core";
// import { HttpClient } from "@angular/common/http";
// import { Observable } from "rxjs";
// import { environment } from "../../../environments/environment";

// @Injectable({
//   providedIn: "root",
// })
// export class BatchesService {
//   getBatches(): Observable<any> {
//     return this.http.get(environment.apiBasePath + "v1/batches");
//   }

//   getBatch(id: number): Observable<any> {
//     return this.http.get(environment.apiBasePath + "v1/batches/" + id);
//   }

//   import(params: any) {
//     return this.http.post(
//       environment.apiBasePath + "v1/batches/import",
//       params
//     );
//   }

//   create(params: { name: string; }) {
//     return this.http.post(environment.apiBasePath + "v1/batches", params);
//   }

//   update(id: number, data: { name: string; }) {
//     return this.http.put(environment.apiBasePath + "v1/batches/" + id, data);
//   }

//   delete(id: number): Observable<any> {
//     return this.http.delete(environment.apiBasePath + "v1/batches/" + id);
//   }

//   constructor(private http: HttpClient) {}
// }
