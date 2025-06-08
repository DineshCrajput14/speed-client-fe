import { Component, OnInit } from '@angular/core';
import { LedgerGroupsService, LedgerGroup } from './ledger-groups.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LedgerGroupEditorComponent } from './ledger-groups-editor/ledger-group-editor.component';

@Component({
  selector: 'app-ledger-groups',
  templateUrl: './ledger-groups.component.html',
  standalone: true,
  imports: [CommonModule, LedgerGroupEditorComponent, FormsModule],
})
export class LedgerGroupsComponent implements OnInit {
  ledgerGroups: LedgerGroup[] = [];
  selectedGroup: LedgerGroup = { LedgerGroupID: 0, LedgerGroupName: '' };
  isEditMode = false;
  showModal = false;

  constructor(private service: LedgerGroupsService) {}

  ngOnInit() {
    this.loadGroups();
  }

  loadGroups() {
    this.service.getAll(1).subscribe((groups) => (this.ledgerGroups = groups));
  }

  openModal(group: LedgerGroup | null, edit: boolean) {
    this.selectedGroup = group
      ? { ...group }
      : { LedgerGroupID: 0, LedgerGroupName: '' };
    this.isEditMode = edit;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  onSaved() {
    this.closeModal();
    this.loadGroups();
  }

  deleteGroup(id: number) {
    if (confirm('Delete this ledger group?')) {
      this.service.delete(id).subscribe(() => this.loadGroups());
    }
  }
}
