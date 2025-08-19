import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgGridModule } from 'ag-grid-angular';
import { EditDeleteRendererComponent } from '../common/renderer/edit-delete-rendered.component';
import { ColDef, GridApi } from 'ag-grid-community';
import { Subject } from 'rxjs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AuthService } from '../../utils/services/auth.service';
import { ErrorHandlingService } from '../../utils/services/error-handling.service';
import { Title } from '@angular/platform-browser';
// import { State, statesService } from './states.service';
import { ToastrMessage } from '../../utils/services/toastrmessage.service';
import { NoRecordFoundImageComponent } from '../common/no-record-found-image.component';
import { AppIsLoadingComponent } from '../common/app-is-loading.component';
import { StatesEditorComponent } from './states-editor/states-editor.component';
import { State, StatesService } from './states.service';
import { DeleteModalComponent } from '../common/delete-modal/delete-modal.component';
import { ExcelService } from '../common/export-file.service';

@Component({
  selector: 'app-states',
  standalone: true,
  imports: [
    CommonModule,
    NoRecordFoundImageComponent,
    AppIsLoadingComponent,
    AgGridModule,
    // EditDeleteRendererComponent,
  ],
  templateUrl: './states.component.html',
})
export class StatesComponent implements OnInit {
  showInfo = false;
  isLoading: boolean | undefined;
  onClose = new Subject<boolean>();
  isShowLoadingSpinner = true;
  defaultColDef = { resizable: true };
  infoMessage = '';
  gridApi: any;
  gridRowDataStates = [];

  companyId: number = 2;
  countryId: number = 2;
  rowCount: number = 0;

  gridColumnDefsStates: ColDef[] = [
    {
      headerName: 'State Name',
      field: 'stateName',
      width: 280,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
      sort: 'asc',
    },
    {
      headerName: 'State Code',
      field: 'stateCode',
      width: 280,
      sortable: true,
      sortingOrder: ['asc', 'desc'],
      filter: true,
      sort: 'asc',
    },
    {
      headerName: 'Action',
      field: 'action',
      width: 150,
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
    public bsModalRef: BsModalRef,
    private excelService: ExcelService,
    private errorHandlingService: ErrorHandlingService,
    private toastrMessage: ToastrMessage,
    private modalService: BsModalService
  ) {}

  ngOnInit() {
    this.title.setTitle('State | SFS');
    this.getStates();
  }

  getStates() {
    this.isLoading = true;
    this.isShowLoadingSpinner = true;
    this.gridRowDataStates = [];
    this.rowCount = 0;

    this.statesService.getStatesList(this.companyId, this.countryId).subscribe({
      next: (result: any) => {
        const states = result.states || [];
        if (states.length) {
          this.gridRowDataStates = states.map((state: State) => ({
            ...state,
          }));
          this.rowCount = this.gridRowDataStates.length;
        } else {
          this.gridRowDataStates = [];
          this.rowCount = 0;
          this.toastrMessage.showWarning('No state records found');
        }
        this.isLoading = false;
        this.isShowLoadingSpinner = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        this.isShowLoadingSpinner = false;
        this.errorHandlingService.errors(err);
      },
    });
  }

  onGridReady(params: any) {
    this.gridApi = params.api;
  }

  onFilterChanged(params: { api: { getDisplayedRowCount: () => number } }) {
    this.rowCount = params.api?.getDisplayedRowCount();
  }
  exportFile() {
  }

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
    const onClose$ = bsModalRef.content?.onClose;
    if (onClose$) {
      const subscription = onClose$.subscribe({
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
         countryId:2,
        companyId: this.companyId,
        formState: 'EDIT',
      },
    });

    const onClose$ = bsModalRef.content?.onClose;
    if (onClose$) {
      const subscription = onClose$.subscribe({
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

    const subscription = bsModalRef.content?.onClose?.subscribe({
      next: (resultConfirm: boolean) => {
        if (resultConfirm) {
          this.statesService.deleteState(data.stateId).subscribe({
            next: () => {
              this.getStates();
              this.toastrMessage.showSuccessMessage('State Deleted');
            },
            error: (error: any) => {
              this.isLoading = false;
              this.errorHandlingService.errors(error);
            },
          });
        }
        subscription?.unsubscribe();
      },
    });
  }
}
