import { Component, OnInit } from '@angular/core';
import { LedgersService, Ledger } from './ledgers.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LedgersEditorComponent } from './ledgers-editor/ledgers-editor.component';

export interface LedgerEntry {
  id: number;
  ledgerId: number;
}

@Component({
  selector: 'app-ledgers',
  templateUrl: './ledgers.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, LedgersEditorComponent],
})
export class LedgersComponent implements OnInit {
  entries: LedgerEntry[] = [];
  ledgers: Ledger[] = [];

  selectedEntry: any = null;
  showModal = false;
  isEditMode = false;

  getLedgerNameById(id: number): string {
    const ledger = this.ledgers.find((l) => l.LedgerID === id);
    return ledger ? ledger.LedgerName : '-';
  }

  constructor(private service: LedgersService) {}

  ngOnInit() {
    this.loadLedgers();
    this.loadEntries();
  }

  loadEntries() {
    this.service.getAll().subscribe((data: any) => {
      this.entries = data.Ledgers || [];
    });
  }

  loadLedgers() {
    this.service.getLedgerList().subscribe((data: any) => {
      this.ledgers = data.Ledgers || [];
    });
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
