import { Component, OnInit, Optional } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import {
  ColDef,
  GridApi,
  GridReadyEvent,
  FilterChangedEvent,
} from 'ag-grid-community';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';

import { CitiesService, City } from './cities.service';

import { CitiesEditorComponent } from './cities-editor/cities-editor.component';
import { DeleteModalComponent } from '../common/delete-modal/delete-modal.component';
import { AppIsLoadingComponent } from '../common/app-is-loading.component';
import { NoRecordFoundImageComponent } from '../common/no-record-found-image.component';
import { EditDeleteRendererComponent } from '../common/renderer/edit-delete-rendered.component';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';
import { AuthService } from '../../utils/services/auth.service';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';
import { GlobalService } from '../../utils/services/global.service';
import { StatesService } from '../states/states.service';
import { DistrictsService } from '../district/district.service';

@Component({
  selector: 'app-cities',
  templateUrl: './cities.component.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AppIsLoadingComponent,
    NoRecordFoundImageComponent,
    AgGridModule,
  ],
})
export class CitiesComponent implements OnInit {
  isLoading = false;
  isEditMode = false;
  showModal = false;
  selectedCity: City | null = null;
  gridApi: GridApi | undefined;
  gridRowDataCities: City[] = [];

  states: { stateId: number; stateName: string }[] = [];
  districts: { districtId: number; districtName: string }[] = [];
  stateId: number | null = null;
  districtId: number | null = null;

  gridColumnDefsCities: ColDef<City>[] = [];
  defaultColDef: ColDef = { sortable: true, filter: true, resizable: true };
  companyId: number;

  constructor(
    private title: Title,
    private citiesService: CitiesService,
    private statesService: StatesService,
    private districtsService: DistrictsService,
    private toastrMessage: ToastrMessage,
    public authService: AuthService,
    private modalService: BsModalService,
    private errorHandlingService: ErrorHandlingService,
    private globalService: GlobalService,
    @Optional() public bsModalRef: BsModalRef
  ) {
    this.companyId = this.globalService.getCompanyId() ?? 0;

    this.gridColumnDefsCities = [
      { headerName: 'City Name', field: 'ledgerCityName', width: 200 },
      {
        headerName: 'Actions',
        field: 'actions',
        cellRenderer: EditDeleteRendererComponent,
        cellRendererParams: {
          onEdit: this.editCityModal.bind(this),
          onDelete: this.deleteCityModal.bind(this),
        },
      },
    ];
  }

  ngOnInit(): void {
    this.title.setTitle('Cities | SFS');
    this.getStates();
  }

  getStates(): void {
    this.isLoading = true;
    this.statesService.getStatesList(this.companyId).subscribe({
      next: (res) => {
        this.states = res?.states || [];
        if (this.states.length && !this.stateId) {
          this.stateId = this.states[0].stateId;
          this.getDistricts();
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandlingService.errors(err);
      },
    });
  }

  onStateChange(): void {
    this.districtId = null;
    this.gridRowDataCities = [];
    this.getDistricts();
  }

  getDistricts(): void {
    if (!this.stateId) {
      this.districts = [];
      return;
    }

    this.isLoading = true;
    this.districtsService.getDistricts(this.companyId, this.stateId).subscribe({
      next: (res) => {
        this.districts = res?.district || [];
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorHandlingService.errors(err);
      },
    });
  }

  getCities(): void {
    if (!this.stateId || !this.districtId) {
      this.gridRowDataCities = [];
      return;
    }

    this.isLoading = true;
    this.citiesService
      .getCities(this.companyId, this.stateId, this.districtId)
      .subscribe({
        next: (res: { city: City[] }) => {
          this.gridRowDataCities = res.city || [];
          this.isLoading = false;
        },
        error: (err) => {
          this.isLoading = false;
          this.errorHandlingService.errors(err);
        },
      });
  }

  onGridReady(event: GridReadyEvent<City>): void {
    this.gridApi = event.api;
  }

  onFilterChanged(event: FilterChangedEvent<City>): void {
    this.gridApi?.refreshCells();
  }

  newCityModal(): void {
    const bsModalRef = this.modalService.show(CitiesEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: { formState: 'NEW', companyId: this.companyId },
    });

    if (bsModalRef.content) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) this.getCities();
          subscription.unsubscribe();
        },
      });
    }
  }

  editCityModal(data: City): void {
    
    const bsModalRef = this.modalService.show(CitiesEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        formState: 'EDIT',
        editCityId: data.ledgerCityId,
        companyId: this.companyId,
        
      },
    });

    if (bsModalRef.content) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) this.getCities();
          subscription.unsubscribe();
        },
      });
    }
  }

  deleteCityModal(data: City): void {
    const bsModalRef = this.modalService.show(DeleteModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: { message: `Do you want to remove the city?` },
    });

    const subscription = bsModalRef.content!.onClose.subscribe({
      next: (resultConfirm: boolean) => {
        if (resultConfirm) {
          this.citiesService.deleteCity(data.ledgerCityId!).subscribe({
            next: () => {
              this.toastrMessage.showSuccessMessage('City Deleted');
              this.getCities();
            },
            error: (err) => this.errorHandlingService.errors(err),
          });
        }
        subscription.unsubscribe();
      },
    });
  }

  exportFile(): void {
    console.log('Export file clicked');
  }
}
