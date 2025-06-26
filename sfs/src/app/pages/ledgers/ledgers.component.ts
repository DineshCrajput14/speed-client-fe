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
  selectedEntry: LedgerEntry | null = null;

  isEditMode = false;
  showModal = false;

  getLedgerNameById(id: number): string {
    const ledger = this.ledgers.find((l) => l.LedgerID === id);
    return ledger ? ledger.LedgerName : '-';
  }

  constructor(private service: LedgersService) {}

  ngOnInit() {
    this.loadEntries();
    this.loadLedgers();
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

  openModalFromLedger(ledger: Ledger) {
    this.selectedEntry = {
      id: ledger.LedgerID,
      ledgerId: ledger.LedgerID,
    };
    this.isEditMode = true;
    this.showModal = true;
  }

  openModal(entry: LedgerEntry | null, edit: boolean) {
    this.selectedEntry = entry
      ? { ...entry }
      : {
          id: 0,
          ledgerId: this.ledgers[0]?.LedgerID || 0,
        };
    this.isEditMode = edit;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  onSaved() {
    this.closeModal();
    this.loadEntries();
  }

  deleteEntry(id: number) {
    if (confirm('Delete this entry?')) {
      this.service.delete(id).subscribe(() => this.loadEntries());
    }
  }
}
