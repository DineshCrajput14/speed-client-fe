import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  Input,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import {
  InventoryUnitCategory,
  InventoryUnitService,
  InventoryUnitType,
  InventoryUQC,
  InventoryUnits,
} from '../inventory-units.service';
import { ToastrMessage } from '../../../utils/services/toastrmessage.service';
import { ErrorHandlingService } from '../../../utils/services/error-handling.service';
import { CancelService } from '../../../utils/services/cancel.service';
import { AppIsLoadingComponent } from '../../common/app-is-loading.component';
import { CommonModule } from '@angular/common';
import { ToastrModule } from 'ngx-toastr';
import { GlobalService } from '../../../utils/services/global.service';

@Component({
  selector: 'app-inventory-units-editor',
  templateUrl: './inventory-units-editor.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, AppIsLoadingComponent, ToastrModule],
})
export class InventoryUnitsEditorComponent implements OnInit {
  @ViewChild('f') form!: NgForm;

  // @Input() editUnitId: number | null = null;
  // @Input() formState: 'NEW' | 'EDIT' = 'NEW';
  // @Input() companyId!: number;

  editUnitId: number | null = null; // @Input() remove karo
  formState: 'NEW' | 'EDIT' = 'NEW';
  companyId!: number;
  
  uqcList: InventoryUQC[] = [];
  unitTypeList: InventoryUnitType[] = [];
  parentUnitList: InventoryUnits[] = [];
  categories: InventoryUnitCategory[] = [];

  isLoading = false;
  dataChanged = false;
  onClose = new Subject<boolean>();

  unit: any = {
    unitName: '',
    printName: '',
    decimals: 0,
    unitType: '',
    parentQty: null,
    parentId: 0,
    unitCategoryId: '',
    uqcId: '',
  };

  constructor(
    public bsModalRef: BsModalRef,
    private InventoryUnitService: InventoryUnitService,
    private toastr: ToastrMessage,
    private cancelService: CancelService,
    private errorHandlingService: ErrorHandlingService,
    private globalService: GlobalService
  ) {}

  ngOnInit() {
    if (!this.companyId) {
      this.companyId = this.globalService.getCompanyId() ?? 0;
    }

    this.loadUQCList();
    this.loadUnitCategories();
    this.loadunitTypes();
    this.loadInventoryParentList();
    // console.log('unit----', this.editUnitId);
    
    if (
      this.formState === 'EDIT' &&
      this.editUnitId != null &&
      this.editUnitId > 0
    ) {
      this.getUnit(this.editUnitId);
    }
  }

  loadUnitCategories() {
    this.InventoryUnitService.getAllUnitCategory(this.companyId).subscribe({
      next: (res: any) => {
        this.categories = res.unitTypes || [];
      },
      error: (err) => console.error('Error loading Unit categories', err),
    });
  }

  loadUQCList() {
    this.InventoryUnitService.getAllInventoryUnitUQC(this.companyId).subscribe({
      next: (res: any) => {
        this.uqcList = res.uqcs || [];
        console.log('UQC LIST RESPONSE → ', this.uqcList);
      },
      error: (err) => {
        this.errorHandlingService.errors(err);
      },
    });
  }

  loadInventoryParentList() {
    this.InventoryUnitService.getinventoryUnits(this.companyId).subscribe({
      next: (res: any) => {
        this.parentUnitList = res.units || [];
      },
      error: (err) => {
        this.errorHandlingService.errors(err);
      },
    });
  }

  loadunitTypes() {
    this.InventoryUnitService.getAllUnitType(this.companyId).subscribe({
      next: (res: any) => {
        this.unitTypeList = res.unitTypes || [];
      },
      error: (err) => {
        this.errorHandlingService.errors(err);
      },
    });
  }

  getUnit(unitId: number): void {
    this.isLoading = true;

    this.InventoryUnitService.getInventoryUnitById(
      this.companyId,
      unitId
    ).subscribe({
      next: (res: any) => {
        const d = res?.data || {};
        this.unit = {
          unitName: d.unitName,
          printName: d.printName,
          decimals: d.decimals,
          unitType: d.unitType,
          parentQty: d.parentQty,
          parentId: d.parentId,
          unitCategoryId: d.unitCategoryId,
          uqcId: d.uQCId,
        };
        console.log('GET UNIT RESPONSE:', d);
        this.editUnitId = d.unitId;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandlingService.errors(error);
      },
    });
  }

  save(): void {
    this.saveUnit(true);
  }

  saveAndAddMore(): void {
    this.saveUnit(false);
  }

  onSaveAndAddMore(form: NgForm): void {
    Object.values(form.controls).forEach((control) => control.markAsTouched());
  }

  // saveUnit(closeModal: boolean): void {
  //   this.isLoading = true;
  //   this.dataChanged = true;

  //   const payload: any = {
  //     unitName: this.unit.unitName,
  //     printName: this.unit.printName,
  //     decimals: this.unit.decimals,
  //     unitType: Number(this.unit.unitType),
  //     parentQty: Number(this.unit.parentQty),
  //     parentId: Number(this.unit.parentId),
  //     unitCategoryId: Number(this.unit.unitCategoryId),
  //     uqcId: Number(this.unit.uqcId),
  //     companyId: this.companyId,

  //     ...(this.formState === 'EDIT' && this.editUnitId
  //       ? { unitId: this.editUnitId }
  //       : {}),
  //   };
  //   console.log('payload ', payload);
  //   const request =
  //     this.formState === 'EDIT' && this.editUnitId
  //       ? this.InventoryUnitService.updateInventoryUnit(payload)
  //       : this.InventoryUnitService.saveInventoryUnit(payload);

  //   request.subscribe({
  //     next: () => {
  //       if (closeModal) {
  //         this.onClose.next(this.dataChanged);
  //         this.bsModalRef.hide();
  //         this.toastr.showSuccessMessage(
  //           this.formState === 'EDIT' ? 'Unit Updated' : 'Unit Added'
  //         );
  //       } else {
  //         this.formState = 'NEW';
  //         this.form.resetForm();
  //         this.unit = {
  //           unitName: '',
  //           printName: '',
  //           decimals: 0,
  //           unitType: '',
  //           parentQty: null,
  //           parentId: 0,
  //           unitCategoryId: '',
  //           uqcId: '',
  //         };
  //         this.toastr.showSuccessMessage('Unit Added');
  //         this.isLoading = false;
  //       }
  //     },
  //     error: (error) => {
  //       this.isLoading = false;
  //       this.errorHandlingService.errors(error);
  //     },
  //   });
  // }


saveUnit(closeModal: boolean): void {
  this.isLoading = true;
  this.dataChanged = true;

  const payload: any = {
    unitName: this.unit.unitName,
    printName: this.unit.printName,
    decimals: this.unit.decimals,
    unitType: Number(this.unit.unitType),
    parentQty: Number(this.unit.parentQty),
    parentId: Number(this.unit.parentId),
    unitCategoryId: Number(this.unit.unitCategoryId),
    uqcId: Number(this.unit.uqcId),
    companyId: this.companyId,
  };

console.log('Editor Init - formState:', this.formState, 'editUnitId:', this.editUnitId);

  console.log("Using service method:...........", 
  this.formState === 'EDIT' && this.editUnitId != null && this.editUnitId > 0 ? 
  "updateInventoryUnit" : "saveInventoryUnit"
);
 
  if (this.formState === 'EDIT' && this.editUnitId != null && this.editUnitId > 0) {
    payload.unitId = this.editUnitId;
  }

  console.log("payload", payload);

  const request =
    this.formState === 'EDIT' && this.editUnitId != null && this.editUnitId > 0
      ? this.InventoryUnitService.updateInventoryUnit(payload)
      : this.InventoryUnitService.saveInventoryUnit(payload);

  request.subscribe({
    next: () => {
      if (closeModal) {
        this.onClose.next(this.dataChanged);
        this.bsModalRef.hide();
        this.toastr.showSuccessMessage(
          this.formState === 'EDIT' ? 'Unit Updated' : 'Unit Added'
        );
      } else {
        this.formState = 'NEW';
        this.form.resetForm();
        this.unit = {
          unitName: '',
          printName: '',
          decimals: 0,
          unitType: '',
          parentQty: null,
          parentId: 0,
          unitCategoryId: '',
          uqcId: ''
        };
        this.toastr.showSuccessMessage('Unit Added');
        this.isLoading = false;
      }
    },
    error: (error) => {
      this.isLoading = false;
      this.errorHandlingService.errors(error);
    },
  });
}



  @HostListener('document:keydown.escape', ['$event'])
  onKeyEscape(): void {
    if (document.getElementsByClassName('modal').length < 2) {
      this.cancel();
    }
  }

  cancel(): void {
    if (this.isLoading) return;

    if (!this.form.dirty || this.dataChanged) {
      this.onClose.next(this.dataChanged);
      this.bsModalRef.hide();
      return;
    }

    if (this.form.dirty) {
      this.cancelService.cancel(this.bsModalRef);
    }
  }
}
