// import { Component, OnInit, Optional } from "@angular/core";
// import { Title } from "@angular/platform-browser";
// import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
// import { Subject } from "rxjs";
// import { BatchesService } from "./batches.service";
// import { EditDeleteRendererComponent } from "../common/renderer/edit-delete-rendered.component";
// import { BatchesEditorComponent } from "./batches-editor/batches-editor.component";
// import { ExcelService } from "../common/export-file.service";
// import { GridApi } from "ag-grid-community";
// import { DeleteModalComponent } from "../common/delete-modal/delete-modal.component";
// import { ToastrMessage } from "../../utils/services/toastrmessage.service";
// import { AuthService } from "../../utils/services/auth.service";
// import { ErrorHandlingService } from "../../utils/services/error-handling.service";

// @Component({
//   selector: "app-batches",
//   templateUrl: "./batches.component.html",
// })
// export class BatchesComponent implements OnInit {
//   isLoading: boolean;
//   onClose = new Subject<boolean>();
//   defaultColDef = { resizable: true };
//   gridApi: GridApi;
//   gridRowDataBatches = [];
//   rowCount: number = 0;
//   gridColumnDefsBatches = [
//     {
//       headerName: "Batch Name",
//       field: "name",
//       width: 280,
//       sortable: true,
//       sortingOrder: ["asc", "desc"],
//       filter: true,
//       sort: "asc",
//     },
//     {
//       headerName: "Action",
//       field: "Action",
//       width: 155,
//       cellRendererFramework: EditDeleteRendererComponent,
//       cellRendererParams: {
//         onEdit: this.editBatchModal.bind(this),
//         onDelete: this.deleteBatchModal.bind(this),
//       },
//     },
//   ];

//   constructor(
//     private title: Title,
//     private batchesService: BatchesService,
//     private toastrMessage: ToastrMessage,
//     @Optional() public bsModalRef: BsModalRef,
//     public authService: AuthService,
//     private modalService: BsModalService,
//     private excelService: ExcelService,
//     // private importModalService: ImportModalService,
//     private errorHandlingService: ErrorHandlingService
//   ) {}

//   ngOnInit() {
//     this.title.setTitle("Batches | Rapid ERP");
//     this.getBatches();
//   }

//   getBatches() {
//     this.isLoading = true;
//     this.gridRowDataBatches = [];
//     this.rowCount = 0;
//     this.batchesService.getBatches().subscribe({
//       next: (resultGetBatches) => {
//         if (resultGetBatches && (resultGetBatches.batches || []).length) {
//           this.gridRowDataBatches = resultGetBatches.batches.map((batch) => ({
//             ...batch,
//             resource: "Masters",
//             module: "Admission",
//           }));
//           this.rowCount = this.gridRowDataBatches.length;
//         }
//         this.isLoading = false;
//       },
//       error: (error) => {
//         this.isLoading = false;
//         this.errorHandlingService.errors(error);
//       },
//     });
//   }

//   onGridReady(params: { api: GridApi<any>; }) {
//     this.gridApi = params.api;
//   }

//   onFilterChanged(params: { api: { getDisplayedRowCount: () => number; }; }) {
//     this.rowCount = params.api?.getDisplayedRowCount();
//   }

//   exportFile() {
//     let excelFileRecord: any[] = [];
//     this.gridApi.forEachNodeAfterFilterAndSort((batches, index) => {
//       excelFileRecord.push({
//         "Sr No.": index + 1,
//         "Batch Name": batches.data.name,
//       });
//     });
//     this.excelService.exportAsExcelFile(excelFileRecord, "batches");
//   }


//   getInstructionsForBatchesMaster() {
//     return ['"Batch Name" must not be empty.'];
//   }

//   editBatchModal(data) {
//     const bsModalRef = this.modalService.show(BatchesEditorComponent, {
//       animated: true,
//       backdrop: "static",
//       keyboard: false,
//       class: "modal-md",
//       initialState: {
//         batchEditId: data.id,
//         formState: "EDIT",
//       },
//     });
//     const subscription = bsModalRef.content.onClose.subscribe({
//       next: (result: boolean) => {
//         if (result) {
//           this.getBatches();
//         }
//         subscription.unsubscribe();
//       },
//     });
//   }

//   deleteBatchModal(data) {
//     let name: string;
//     this.gridRowDataBatches.find((batch) => {
//       if (batch.id === data.id) {
//         name = batch.name;
//       }
//     });

//     if (!name) {
//       return;
//     }

//     const bsModalRef = this.modalService.show(DeleteModalComponent, {
//       animated: true,
//       backdrop: "static",
//       keyboard: false,
//       class: "modal-md",
//       initialState: {
//         message: `Do you want to remove the batch <b> "${name}" </b> ?`,
//         name: name,
//       },
//     });
//     const subscription = bsModalRef.content.onClose.subscribe({
//       next: (resultConfirm: boolean) => {
//         if (resultConfirm) {
//           this.batchesService.delete(data.id).subscribe({
//             next: () => {
//               this.getBatches();
//               this.toastrMessage.showSuccessMessage("Batch Deleted");
//             },
//             error: (error) => {
//               this.isLoading = false;
//               this.errorHandlingService.errors(error);
//             },
//           });
//         }
//         subscription.unsubscribe();
//       },
//     });
//   }

//   newBatchModal() {
//     const bsModalRef = this.modalService.show(BatchesEditorComponent, {
//       animated: true,
//       backdrop: "static",
//       keyboard: false,
//       class: "modal-md",
//       initialState: {
//         formState: "NEW",
//       },
//     });
//     const subscription = bsModalRef.content.onClose.subscribe({
//       next: (result: boolean) => {
//         if (result) {
//           this.getBatches();
//         }
//         subscription.unsubscribe();
//       },
//     });
//   }
// }
