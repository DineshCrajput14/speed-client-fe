import { Component, OnInit } from '@angular/core';
import { LedgersService, LedgerEntry, Ledger } from './ledgers.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LedgersEditorComponent } from './ledgers-editor/ledgers-editor.component';

@Component({
  selector: 'app-ledgers',
  templateUrl: './ledgers.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, LedgersEditorComponent],
})
export class LedgersComponent implements OnInit {
  entries: LedgerEntry[] = [];
  ledgers: Ledger[] = [];
    ledgerGroups: any[] = [];
  selectedEntry: LedgerEntry = {
    id: 0,
    voucherType: '',
    voucherDate: '',
    voucherNo: '',
    ledgerId: 0,
  };
  searchText: string = '';
searchParentGroup: string = '';
searchCity: string = '';
parentGroups: any[] = []; // API se load karen
cities: any[] = []; // API se load karen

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
    this.service.getAll().subscribe((data) => (this.entries = data));
  }

  loadLedgers() {
    this.service.getLedgerList().subscribe((data) => (this.ledgers = data));
  }
    deleteGroup(id: number) {
    if (confirm('Delete this ledger group?')) {
    }
  }

  openModal(entry: LedgerEntry | null, edit: boolean) {
    this.selectedEntry = entry
      ? { ...entry }
      : {
          id: 0,
          voucherType: '',
          voucherDate: '',
          voucherNo: '',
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
