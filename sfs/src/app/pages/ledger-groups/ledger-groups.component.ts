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
  ) {}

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
      // next: (res :LedgerGroup[]) => {
      //   this.ledgerGroups  = res;
      //   console.log(res);
      // },
      // error: (error) => {
      //   alert('Failed to fetch ledger Group. Please try again.');
      // }
      next: (res) => {
        console.log('API response:', res); // Just for debugging
        this.ledgerGroups = res.Groups; // ✅ Extract correct array
      },
      error: (err) => {
        console.error('Error loading ledger groups:', err);
      },
    });
  }

  // openModal(group: LedgerGroup | null, edit: boolean) {
  //     this.selectedGroup = group
  //     ? { ...group }
  //     : { LedgerGroupID: 0, LedgerGroupName: '' };
  //   this.isEditMode = edit;
  //   this.showModal = true;
  //   }


  openModal(group: any, edit: boolean) {
    if (group) {
      this.selectedGroup = {
        LedgerGroupID: group.GroupID,
        LedgerGroupName: group.GroupName,
        ParentName: group.ParentGroupName,
        Category: group.CategoryName
      };
    } else {
      this.selectedGroup = {
        LedgerGroupID: 0,
        LedgerGroupName: '',
        ParentName: '',
        Category: ''
      };
    }
  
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
      // this.service.delete(id).subscribe(() => this.loadGroups());
    }
  }
}
