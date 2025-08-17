// import { Component, OnInit, HostListener, ViewChild } from "@angular/core";
// import { Subject } from "rxjs";
// import { BsModalRef } from "ngx-bootstrap/modal";
// import { BatchesService } from "../batches.service";
// import { NgForm } from "@angular/forms";
// import { ErrorHandlingService } from "src/app/utils/services/error-handling.service";
// import { CancelService } from "src/app/utils/services/cancel.service";
// import { ToastrMessage } from "src/app/utils/services/toastrmessage.service";

// @Component({
//   selector: "app-batches-editor",
//   templateUrl: "./batches-editor.component.html",
// })
// export class BatchesEditorComponent implements OnInit {
//   @ViewChild("f") form: NgForm;
//   isLoading: boolean;
//   dataChanged: boolean;
//   formState: string;
//   batchName: string;
//   batchEditId: number;
//   onClose = new Subject<boolean>();

//   constructor(
//     public bsModalRef: BsModalRef,
//     private batchesService: BatchesService,
//     private errorHandlingService: ErrorHandlingService,
//     private cancelService: CancelService,
//     private toastrMessage: ToastrMessage
//   ) {}

//   ngOnInit() {
//     if (this.formState === "EDIT") {
//       this.editBatch(this.batchEditId);
//     }
//   }

//   save() {
//     this.saveBatch(true);
//   }

//   saveAndAddMore() {
//     this.saveBatch(false);
//   }

//   saveBatch(closeTheModal: boolean) {
//     let observable;
//     this.isLoading = true;
//     this.dataChanged = true;
//     const params = {
//       name: this.batchName,
//     };
//     if (this.formState === "EDIT") {
//       observable = this.batchesService.update(this.batchEditId, params);
//     } else if (this.formState === "NEW" || this.formState === "QUICK_ADD") {
//       observable = this.batchesService.create(params);
//     }
//     observable.subscribe({
//       next: () => {
//         if (closeTheModal) {
//           this.onClose.next(this.dataChanged);
//           this.bsModalRef.hide();
//           if (this.formState === "NEW") {
//             this.toastrMessage.showSuccessMessage("Batch Added");
//           } else if (this.formState === "EDIT") {
//             this.toastrMessage.showSuccessMessage("Batch Updated");
//           }
//         } else {
//           this.formState = "NEW";
//           this.toastrMessage.showSuccessMessage("Batch Added");
//           this.form.resetForm();
//           this.isLoading = false;
//         }
//       },
//       error: (error) => {
//         this.isLoading = false;
//         this.errorHandlingService.errors(error);
//       },
//     });
//   }

//   editBatch(batchId: number) {
//     this.isLoading = true;
//     this.batchesService.getBatch(batchId).subscribe({
//       next: (resultEditState) => {
//         if (resultEditState && resultEditState.batch) {
//           this.batchName = resultEditState.batch.name;
//         }
//         this.isLoading = false;
//       },
//       error: (error) => {
//         this.isLoading = false;
//         this.errorHandlingService.errors(error);
//       },
//     });
//   }

//   @HostListener("document:keydown.escape", ["$event"])
//   onKeyEscape() {
//     if (document.getElementsByClassName("modal").length < 2) {
//       this.cancel();
//     }
//   }

//   cancel() {
//     if (this.isLoading) {
//       return;
//     }
//     if (!this.form.dirty || this.dataChanged) {
//       this.onClose.next(this.dataChanged);
//       this.bsModalRef.hide();
//       return;
//     }
//     if (this.form.dirty) {
//       this.cancelService.cancel(this.bsModalRef);
//     }
//   }
// }
