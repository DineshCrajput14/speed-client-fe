import { Component, OnInit, Optional } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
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
import { DistrictsService, District } from './district.service';
import { NoRecordFoundImageComponent } from '../common/no-record-found-image.component';
import { AppIsLoadingComponent } from '../common/app-is-loading.component';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';
import { AuthService } from '../../utils/services/auth.service';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';
import { GlobalService } from '../../utils/services/global.service';
import { DistrictsEditorComponent } from './district-editor/district-editor.component';
import { AgGridModule } from 'ag-grid-angular';
import { State, StatesService } from '../states/states.service';

@Component({
  selector: 'app-districts',
  templateUrl: './district.component.html',
  imports: [
    CommonModule,
    NoRecordFoundImageComponent,
    AgGridModule,
    FormsModule,
    AppIsLoadingComponent,
  ],
})
export class DistrictsComponent implements OnInit {
  isLoading = false;
  gridApi: GridApi | undefined;
  gridRowDataDistricts: District[] = [];
  gridColumnDefsDistricts: ColDef<District>[] = [];
  selectedStateId!: number;
  defaultColDef = { resizable: true };
  states: State[] = [];
  stateId: number | undefined;
  companyId: number;

  constructor(
    private title: Title,
    private districtsService: DistrictsService,
    private statesService: StatesService,
    private toastrMessage: ToastrMessage,
    public authService: AuthService,
    private modalService: BsModalService,
    private errorHandlingService: ErrorHandlingService,
    private globalService: GlobalService,
    @Optional() public bsModalRef: BsModalRef
  ) {
    this.companyId = this.globalService.getCompanyId() ?? 0;

    this.gridColumnDefsDistricts = [
      {
        headerName: 'State Name',
        field: 'stateName',
        width: 200,
        sortable: true,
        filter: true,
      },
      {
        headerName: 'District Name',
        field: 'districtName',
        width: 280,
        sortable: true,
        filter: true,
      },
      {
        headerName: 'Actions',
        field: 'actions',
        cellRenderer: EditDeleteRendererComponent,
        cellRendererParams: {
          onEdit: this.editDistrictModal.bind(this),
          onDelete: this.deleteDistrictModal.bind(this),
        },
      },
    ];
  }

  ngOnInit() {
    this.title.setTitle('Districts | SFS');
    this.getStates();
  }

  getStates() {
    this.isLoading = true;
    this.statesService.getStatesList(this.companyId).subscribe({
      next: (res) => {
        this.states = res?.states || [];
        if (this.states.length && !this.stateId) {
          this.stateId = this.states[0].stateId;
        }
        this.getDistricts();
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandlingService.errors(err);
      },
    });
  }
  getDistricts() {
    if (!this.stateId) {
      this.gridRowDataDistricts = [];
      return;
    }

    this.isLoading = true;
    this.gridRowDataDistricts = [];

    this.districtsService.getDistricts(this.companyId, this.stateId).subscribe({
      next: (res) => {
        const districts = res?.district || [];
        if (this.gridApi) {
          this.gridRowDataDistricts = res?.district || [];
        } else {
          this.gridRowDataDistricts = districts;
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandlingService.errors(err);
      },
    });
  }

  // getDistricts() {
  //   if (!this.stateId) {
  //     this.gridRowDataDistricts = [];
  //     return;
  //   }

  //   this.isLoading = true;
  //   this.gridRowDataDistricts = [];

  //   this.districtsService.getDistricts(this.companyId, this.stateId).subscribe({
  //     next: (res) => {
  //       this.gridRowDataDistricts = res?.district || [];
  //       this.isLoading = false;
  //     },
  //     error: (err) => {
  //       this.isLoading = false;
  //       this.errorHandlingService.errors(err);
  //     },
  //   });
  // }

  onGridReady(event: GridReadyEvent<District>) {
    this.gridApi = event.api;
  }

  onFilterChanged(event: FilterChangedEvent<District>) {
    if (this.gridApi) {
      this.gridApi.refreshCells();
    }
  }

  newDistrictModal() {
    const bsModalRef = this.modalService.show(DistrictsEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        formState: 'NEW',
        companyId: this.companyId,
        selectedStateId: this.stateId,
      },
    });
    if (bsModalRef.content) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) this.getDistricts();
          subscription.unsubscribe();
        },
      });
    }
  }

  editDistrictModal(data: any) {
    const bsModalRef = this.modalService.show(DistrictsEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        formState: 'EDIT',
        editDistrictId: data.districtId,
        companyId: this.companyId,
      },
    });
    if (bsModalRef.content) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) this.getDistricts();
          subscription.unsubscribe();
        },
      });
    }
  }

  deleteDistrictModal(data: any) {
    const bsModalRef = this.modalService.show(DeleteModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: { message: `Do you want to remove the district?` },
    });
    const subscription = bsModalRef.content!.onClose.subscribe({
      next: (resultConfirm: boolean) => {
        if (resultConfirm) {
          this.districtsService.deleteDistrict(data.districtId).subscribe({
            next: () => {
              this.getDistricts();
              this.toastrMessage.showSuccessMessage('District Deleted');
            },
            error: (error) => this.errorHandlingService.errors(error),
          });
        }
        subscription.unsubscribe();
      },
    });
  }

  exportFile() {
    console.log('Export file clicked');
  }
}
