import { Component, OnInit, Optional } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { EditDeleteRendererComponent } from '../common/renderer/edit-delete-rendered.component';
import { StatesEditorComponent } from './states-editor/states-editor.component';
import { ExcelService } from '../common/export-file.service';
import { ColDef, FilterChangedEvent, GridApi } from 'ag-grid-community';
import { GridReadyEvent } from 'ag-grid-community';
import { CommonModule } from '@angular/common';
import { DeleteModalComponent } from '../common/delete-modal/delete-modal.component';
import { StatesService, State } from './states.service';
import { NoRecordFoundImageComponent } from '../common/no-record-found-image.component';
import { AppIsLoadingComponent } from '../common/app-is-loading.component';
import { AgGridModule } from 'ag-grid-angular';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';
import { AuthService } from '../../utils/services/auth.service';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';
import { GlobalService } from '../../utils/services/global.service';  

@Component({
  selector: 'app-states',
  templateUrl: './states.component.html',
  standalone: true,
  imports: [
    CommonModule,
    NoRecordFoundImageComponent,
    AppIsLoadingComponent,
    AgGridModule,
  ],
})
export class StatesComponent implements OnInit {
  isLoading: boolean | undefined;
  gridApi: GridApi | undefined;
  onClose = new Subject<boolean>();
  defaultColDef = { resizable: true };
  gridRowDataStates = [];
  rowCount: number = 0;

  companyId: number;
  countryId: number;

  gridColumnDefsStates: ColDef<State>[] = [
    {
      headerName: 'State Name',
      field: 'stateName',
      width: 280,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
    },
    {
      headerName: 'State Code',
      field: 'stateCode',
      width: 280,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
    },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: EditDeleteRendererComponent,
      cellRendererParams: {
        onEdit: this.editStateModal.bind(this),
        onDelete: this.deleteStateModal.bind(this),
      },
    },
  ];

  constructor(
    private title: Title,
    private statesService: StatesService,
    private toastrMessage: ToastrMessage,
    @Optional() public bsModalRef: BsModalRef,
    public authService: AuthService,
    private modalService: BsModalService,
    private excelService: ExcelService,
    private errorHandlingService: ErrorHandlingService,
    private globalService: GlobalService
  ) {
    this.companyId = this.globalService.getCompanyId() ?? 0;
    this.countryId = this.globalService.getCountryId() ?? 0;
  }

  ngOnInit() {
    this.title.setTitle('States | SFS');
    this.getStates();
  }

  getStates() {
    this.isLoading = true;
    this.gridRowDataStates = [];
    this.rowCount = 0;

    this.statesService.getStatesList(this.companyId, this.countryId).subscribe({
      next: (resultGetState) => {
        if (resultGetState && (resultGetState.states || []).length) {
          this.gridRowDataStates = resultGetState.states.map(
            (state: State) => ({
              ...state,
            })
          );
          this.rowCount = this.gridRowDataStates.length;
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandlingService.errors(error);
      },
    });
  }

  onGridReady(event: GridReadyEvent<State>) {
    this.rowCount = event.api.getDisplayedRowCount();
  }

  onFilterChanged(event: FilterChangedEvent<State>) {
    this.rowCount = event.api.getDisplayedRowCount();
  }

  exportFile() {}

  newStateModal() {
    const bsModalRef = this.modalService.show(StatesEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        formState: 'NEW',
        companyId: this.companyId,
        countryId: this.countryId,
      },
    });
    if (bsModalRef.content) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) {
            this.getStates();
          }
          subscription.unsubscribe();
        },
      });
    }
  }

  editStateModal(data: any) {
    const bsModalRef = this.modalService.show(StatesEditorComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        editStateId: data.stateId,
        companyId: this.companyId,
        countryId: this.countryId,
        formState: 'EDIT',
      },
    });
    if (bsModalRef.content) {
      const subscription = bsModalRef.content.onClose.subscribe({
        next: (result: boolean) => {
          if (result) {
            this.getStates();
          }
          subscription.unsubscribe();
        },
      });
    }
  }

  deleteStateModal(data: any) {
    const bsModalRef = this.modalService.show(DeleteModalComponent, {
      animated: true,
      backdrop: 'static',
      keyboard: false,
      class: 'modal-md',
      initialState: {
        message: `Do you want to remove the state?`,
      },
    });
    const subscription = bsModalRef.content!.onClose.subscribe({
      next: (resultConfirm: boolean) => {
        if (resultConfirm) {
          this.statesService.deleteState(data.stateId).subscribe({
            next: () => {
              this.getStates();
              this.toastrMessage.showSuccessMessage('State Deleted');
            },
            error: (error) => {
              this.isLoading = false;
              this.errorHandlingService.errors(error);
            },
          });
        }
        subscription.unsubscribe();
      },
    });
  }
}
