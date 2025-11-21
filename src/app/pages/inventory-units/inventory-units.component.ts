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
  InventoryUnits,
  InventoryUnitService,
} from './inventory-units.service';
import { StatesService } from '../states/states.service';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';

@Component({
  selector: 'app-units',
  standalone: true,
  imports: [
    CommonModule,
    NoRecordFoundImageComponent,
    AgGridModule,
    FormsModule,
    AppIsLoadingComponent,
  ],
  templateUrl: './inventory-units.component.html',
  styleUrl: './inventory-units.component.css',
})
export class InventoryUnitsComponent implements OnInit {
  gridRowDataUnits: InventoryUnits[] = [];
  gridColumnDefsUnits: ColDef<InventoryUnits>[] = [];
  gridApi: GridApi | undefined;
  selectedUnitId!: number;
  defaultColDef = { resizable: true };
  companyId: number;
  unitId: number | undefined;
  isLoading = false;
  units: InventoryUnits[] = [];

  constructor(
    private title: Title,

    private globalService: GlobalService,
    private unitServices: InventoryUnitService,
    private errorHandlingService: ErrorHandlingService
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
    this.title.setTitle('Districts | SFS');
    // this.getStates();
  }

  getUnits() {
    if (!this.unitId) {
      this.gridRowDataUnits = [];
      return;
    }

    this.isLoading = true;
    this.gridRowDataUnits = [];

    this.unitServices
      .getinventoryUnits(this.companyId, this.unitId)
      .subscribe({
        next: (res) => {
          console.log('API District Response:', res);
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

  editUnitModal(data: any) {}

  deleteUnitModal(data: any) {}

  newUnitModal() {}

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
