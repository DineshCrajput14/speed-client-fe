import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { EditDeleteRendererComponent } from '../common/renderer/edit-delete-rendered.component';
import {
  ColDef,
  FilterChangedEvent,
  GridApi,
  GridReadyEvent,
} from 'ag-grid-community';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DeleteModalComponent } from '../common/delete-modal/delete-modal.component';
import { AgGridModule } from 'ag-grid-angular';
import { NoRecordFoundImageComponent } from '../common/no-record-found-image.component';
import { AppIsLoadingComponent } from '../common/app-is-loading.component';
import { GlobalService } from '../../utils/services/global.service';
import {
  InventoryUnitCategory,
  InventoryUnits,
  InventoryUnitService,
} from './inventory-units.service';
import { StatesService } from '../states/states.service';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';
import { InventoryUnitsEditorComponent } from './inventory-units-editor/inventory-units-editor.component';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';

@Component({
  selector: 'app-units',
  standalone: true,
  imports: [
    CommonModule,
    NoRecordFoundImageComponent,
    AgGridModule,
    FormsModule,
    AppIsLoadingComponent,
    InventoryUnitsEditorComponent 
  ],
  templateUrl: './inventory-units.component.html',
  styleUrl: './inventory-units.component.css',
})
export class InventoryUnitsComponent implements OnInit {
  gridRowDataUnits: InventoryUnits[] = [];
  gridColumnDefsUnits: ColDef<InventoryUnits>[] = [];
  gridApi: GridApi | undefined;
  defaultColDef = { resizable: true };
  companyId: number;
  unitId: number | undefined;
  isLoading = false;

  units: InventoryUnits[] = [];

 

  constructor(
    private title: Title,

    private globalService: GlobalService,
    private unitServices: InventoryUnitService,
    private modalService: BsModalService,
    private errorHandlingService: ErrorHandlingService,
    private toastrMessage: ToastrMessage
  ) {
    this.companyId = this.globalService.getCompanyId() ?? 0;

    this.gridColumnDefsUnits = [
      {
        headerName: 'Unit Name',
        field: 'unitName',
        width: 200,
        sortable: true,
        filter: true,
      },

      {
        headerName: 'Actions',
        field: 'actions',
        cellRenderer: EditDeleteRendererComponent,
        cellRendererParams: {
          onEdit: this.editUnitModal.bind(this),
          onDelete: this.deleteUnitModal.bind(this),
        },
      },
    ];
  }

  ngOnInit() {
    this.title.setTitle('Units | SFS');
     this.getUnits();
  }

  getUnits() {
    // if (!this.unitId) {
    //   this.gridRowDataUnits = [];
    //   return;
    // }
   
    console.log("hello.... ",this.companyId)  
    this.isLoading = true;
    this.gridRowDataUnits = [];
    
    this.unitServices
      .getinventoryUnits(this.companyId )
      .subscribe({
        next: (res) => {
          console.log('API units Response:', res);
          const units = res?.units || [];

          if (this.gridApi) {
            this.gridRowDataUnits = res?.units || [];
          } else {
            this.gridRowDataUnits = units;
          }
          this.isLoading = false;
        },
        error: (err) => {
          this.isLoading = false;
          this.errorHandlingService.errors(err);
        },
      });
  }



editUnitModal(data: any) {
  const bsModalRef = this.modalService.show(InventoryUnitsEditorComponent, {
    animated: true,
    backdrop: 'static',
    keyboard: false,
    initialState: {
      editUnitId: data.unitId,
      formState: 'EDIT',
      companyId: this.companyId
    }
  });
  bsModalRef.content?.onClose.subscribe({
    next: (result: boolean) => {
      if (result) {
        this.getUnits(); 
      }
    }
  });
}


deleteUnitModal(data: any) {
  const unitId = data?.unitId ?? data?.UnitId;
  if (!unitId) return;

  const bsModalRef = this.modalService.show(DeleteModalComponent, {
    animated: true,
    backdrop: 'static',
    keyboard: false,
    class: 'modal-md',
    initialState: {
      message: `Do you want to remove the unit?`,
    },
  });

  bsModalRef.content?.onClose?.subscribe({
    next: (resultConfirm: boolean) => {
      if (resultConfirm) {
        this.unitServices
          .deleteInventoryUnit(this.companyId, unitId)
          .subscribe({
            next: () => {
              this.getUnits();
              this.toastrMessage.showSuccessMessage('Unit Deleted');
            },
            error: (error) => this.errorHandlingService.errors(error),
          });
      }
    },
  });
}



newUnitModal() {
 const bsModalRef = this.modalService.show(InventoryUnitsEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        formState: 'NEW',
        companyId: this.companyId,
        // selectedUnitId: this.unitId,
      },
    });
    if (bsModalRef.content) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) this.getUnits();
          subscription.unsubscribe();
        },
      });
    }

  }

  onGridReady(event: GridReadyEvent<InventoryUnits>) {
    this.gridApi = event.api;
  }

  onFilterChanged(event: FilterChangedEvent<InventoryUnits>) {
    if (this.gridApi) {
      this.gridApi.refreshCells();
    }
  }

  exportFile() {
    console.log('Export file clicked');
  }
}
