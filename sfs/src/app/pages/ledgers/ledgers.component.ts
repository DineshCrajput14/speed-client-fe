import { Component, OnInit } from '@angular/core';
import { LedgersService, Ledger } from './ledgers.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LedgersEditorComponent } from './ledgers-editor/ledgers-editor.component';
import { ColDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { Subject } from 'rxjs';
import { EditDeleteRendererComponent } from '../common/renderer/edit-delete-rendered.component';
import { AgGridModule } from 'ag-grid-angular';

export interface LedgerEntry {
  id: number;
  ledgerId: number;
}

@Component({
  selector: 'app-ledgers',
  templateUrl: './ledgers.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, LedgersEditorComponent,AgGridModule ],
})
export class LedgersComponent implements OnInit {
  isLoading = false;
  gridApi!: GridApi;
  rowCount = 0;
  onClose = new Subject<boolean>();
  entries: LedgerEntry[] = [];
  ledgers: Ledger[] = [];

  selectedEntry: any = null;
  showModal = false;
  isEditMode = false;
  
  defaultColDef = { resizable: true };


gridColumnDefsLedger: ColDef[] = [
    {
      headerName: 'Ledger Name',
      field: 'LedgerName',
      width: 280,
      sortable: true,
      sort: 'asc',
      filter: true,
    },
    
    {
      headerName: 'Parent Group',
      field: 'GroupName',
      width: 180,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Action',
      field: 'Action',
      width: 155,
      cellRenderer: EditDeleteRendererComponent,
      cellRendererParams: {
        onEdit: this.openModalFromLedger.bind(this),   
        onDelete: this.deleteLedger.bind(this),
      },
    },
  ];




  constructor(private service: LedgersService) {}

  ngOnInit() {
    this.loadLedgers();
    // this.loadEntries();
  }

  loadEntries() {
    this.service.getAll().subscribe((data: any) => {
      this.entries = data.Ledgers || [];
    });
  }

  loadLedgers() {
    this.isLoading = true;
    this.rowCount = 0;
    this.service.getLedgerList().subscribe((data: any) => {
      this.ledgers = data.Ledgers || [];
      this.rowCount = this.ledgers.length;
    });
  }


   onGridReady(params: GridReadyEvent) {
      this.gridApi = params.api;
    }
  
    onFilterChanged(params: { api: GridApi }) {
      this.rowCount = params.api?.getDisplayedRowCount();
    }



  getLedgerNameById(id: number): string {
    const ledger = this.ledgers.find((l) => l.LedgerID === id);
    return ledger ? ledger.LedgerName : '-';
  }


  openModalFromLedger(ledger: any) {
    this.selectedEntry = ledger;
    this.isEditMode = true;
    this.showModal = true;
  }

  openModal(entry: any, isEdit: boolean) {
    this.selectedEntry = entry;
    this.isEditMode = isEdit;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  onSaved() {
    this.closeModal();
    this.loadEntries();
  }

  deleteLedger(id: number) {
    if (confirm('Delete this entry?')) {
      this.service.delete(id).subscribe({
        next: () => this.loadEntries(),
        error: (err) => console.error('Delete failed', err),
      });
    }
  }
}
