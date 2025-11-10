// import {
//   Component,
//   OnInit,
//   ViewChild,
//   HostListener,
//   Input,
// } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule, NgForm } from '@angular/forms';
// import { BsModalRef } from 'ngx-bootstrap/modal';
// import { Subject } from 'rxjs';
// import { AgGridModule } from 'ag-grid-angular';
// import { ToastrModule } from 'ngx-toastr';
// import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
// import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
// import { CancelService } from '../../../utils/services/cancel.service';
// import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
// import { GlobalService } from '../../../utils/services/global.service';
// import { InventoryGroupsService } from '../inventory-groups.service';

// @Component({
//   selector: 'app-inventory-groups-editor',
//   standalone: true,
//   templateUrl: './inventory-groups-editor.component.html',
//   imports: [CommonModule, FormsModule, AppIsLoadingComponent, AgGridModule, ToastrModule],
// })
// export class InventoryGroupsEditorComponent implements OnInit {
//   @ViewChild('f') form!: NgForm;
//   @Input() formState: 'NEW' | 'EDIT' = 'NEW';
//   @Input() companyId: number = 0;
//   @Input() editInventoryGroupId!: number;

//   isLoading = false;
//   dataChanged = false;

//   inventoryGroup = {
//     groupId: 0,
//     groupName: '',
//     parentId: '',
//     categoryId: '',
//     protected: 0,
//   };

//   groups: any[] = [];
//   categories: any[] = [];
//   onClose = new Subject<boolean>();

//   constructor(
//     public bsModalRef: BsModalRef,
//     private inventoryGroupsService: InventoryGroupsService,
//     private errorHandlingService: ErrorHandlingService,
//     private cancelService: CancelService,
//     private toastrMessage: ToastrMessage,
//     private globalService: GlobalService
//   ) {}

//   ngOnInit() {
//     this.getCategoriesAndGroups().then(() => {
//       if (this.formState === 'EDIT' && this.editInventoryGroupId) {
//         this.getInventoryGroup(this.editInventoryGroupId);
//       }
//     });
//   }

//   get isEditMode() {
//     return this.formState === 'EDIT';
//   }

//   onParentGroupChange() {
//     const selectedParent = this.groups.find(
//       (g) => g.groupId == this.inventoryGroup.parentId
//     );
//     if (selectedParent && selectedParent.categoryId) {
//       this.inventoryGroup.categoryId = selectedParent.categoryId;
//     }
//   }

//   getCategoriesAndGroups(): Promise<void> {
//     return new Promise((resolve) => {
//       this.inventoryGroupsService.getCategories(this.companyId).subscribe((res) => {
//         this.categories = res?.categories || [];
//         this.inventoryGroupsService.getAllFromApi(this.companyId).subscribe((res) => {
//           this.groups = res?.groups || [];
//           resolve();
//         });
//       });
//     });
//   }

//   getInventoryGroup(id: number) {
//     this.isLoading = true;
//     this.inventoryGroupsService.getGroupById(id, this.companyId).subscribe({
//       next: (result: { inventoryGroup: any[]; }) => {
//         const group = result.inventoryGroup?.[0];
//         if (group) {
//           this.inventoryGroup = {
//             groupId: group.groupId,
//             groupName: group.groupName || '',
//             parentId: group.parentId || '',
//             categoryId: group.categoryId || '',
//             protected: 0,
//           };
//         }
//         this.isLoading = false;
//       },
//       error: (err) => {
//         this.isLoading = false;
//         this.errorHandlingService.errors(err);
//       },
//     });
//   }

//   save() {
//     this.saveInventoryGroup(true);
//   }

//   saveAndAddMore() {
//     this.saveInventoryGroup(false);
//   }

//   markTouched(form: NgForm) {
//     Object.values(form.controls).forEach((control) => control.markAsTouched());
//   }

//   saveInventoryGroup(closeModal: boolean) {
//     this.isLoading = true;
//     this.dataChanged = true;

//     const data = {
//       groupId: this.inventoryGroup.groupId,
//       groupName: this.inventoryGroup.groupName,
//       parentId: this.inventoryGroup.parentId,
//       categoryId: this.inventoryGroup.categoryId,
//       protected: this.inventoryGroup.protected || 0,
//     };

//     const request =
//       this.formState === 'EDIT'
//         ? this.inventoryGroupsService.updateGroup(data, this.companyId)
//         : this.inventoryGroupsService.saveGroup(data, this.companyId);

//     request.subscribe({
//       next: () => {
//         if (closeModal) {
//           this.onClose.next(this.dataChanged);
//           this.bsModalRef.hide();
//           this.toastrMessage.showSuccessMessage(
//             this.isEditMode ? 'Inventory Group Updated' : 'Inventory Group Added'
//           );
//         } else {
//           this.form.resetForm({
//             groupName: '',
//             parentId: '',
//             categoryId: '',
//             protected: 0,
//           });
//           this.toastrMessage.showSuccessMessage('Inventory Group Added');
//           this.isLoading = false;
//         }
//       },
//       error: (err) => {
//         this.isLoading = false;
//         this.errorHandlingService.errors(err);
//       },
//     });
//   }

//   @HostListener('document:keydown.escape')
//   onKeyEscape() {
//     this.cancel();
//   }

//   cancel() {
//     if (this.isLoading) return;
//     if (!this.form.dirty || this.dataChanged) {
//       this.onClose.next(this.dataChanged);
//       this.bsModalRef.hide();
//       return;
//     }
//     this.cancelService.cancel(this.bsModalRef);
//   }
// }
