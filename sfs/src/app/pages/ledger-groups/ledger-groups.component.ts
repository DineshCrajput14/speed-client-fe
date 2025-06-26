import { Component, OnInit } from '@angular/core';
import { LedgerGroupsService, LedgerGroup } from './ledger-groups.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LedgerGroupEditorComponent } from './ledger-groups-editor/ledger-group-editor.component';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../utils/services/global.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ledger-groups',
  templateUrl: './ledger-groups.component.html',
  standalone: true,
  imports: [CommonModule, LedgerGroupEditorComponent, FormsModule],
})
export class LedgerGroupsComponent implements OnInit {
  ledgerGroups: any[] = [];
  companyID: number = 0;
  selectedGroup: LedgerGroup = { LedgerGroupID: 0, LedgerGroupName: '' };
  isEditMode = false;
  showModal = false;

  constructor(
    private http: HttpClient,
    private globalservice: GlobalService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.companyID = Number(this.globalservice.getCompanyID()) || 0;
    if (this.companyID > 0) {
      this.loadGroups();
    }
  }

  loadGroups(): void {
    if (this.companyID === 0) return;
    const url = `http://localhost:8800/api/ledgerGroup/getAll?companyID=${this.companyID}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        this.ledgerGroups = res.Groups;
      },
      error: (err) => {
        console.error('Error loading ledger groups:', err);
      },
    });
  }

  openModal(group: any, edit: boolean) {
    if (group?.Protected === 1) {
      alert(
        'This Is A System Protected Group,\nAnd Required For Basic Functionality.\nSo It Cannot Be Edited.'
      );
      return;
    }

    this.selectedGroup = group
      ? {
        LedgerGroupID: group.GroupID,
        LedgerGroupName: group.GroupName,
        ParentName: group.ParentGroupName,
        Category: group.CategoryName,
      }
      : {
        LedgerGroupID: 0,
        LedgerGroupName: '',
        ParentName: '',
        Category: '',
      };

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

  deleteGroup(group: any) {
    if (group?.Protected === 1) {
      alert(
        'This Is A System Protected Group,\nAnd Required For Basic Functionality.\nSo It Cannot Be Deleted.'
      );
      return;
    }

    if (confirm('Delete this ledger group?')) {
      const url = 'http://localhost:8800/api/ledgerGroup/delete';
      const payload = {
        companyID: this.companyID,
        ledgerGroupID: group.GroupID,
      };

      this.http.post<any>(url, payload).subscribe({
        next: () => this.loadGroups(),
        error: (err) => {
          console.error('Error deleting group:', err);
        },
      });
    }
  }

}
