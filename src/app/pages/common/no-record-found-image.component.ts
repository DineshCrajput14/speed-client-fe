import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-no-record-found-image',
  imports: [CommonModule],
  standalone: true,
  template: `
    <div
      data-testid="no-record-found-image"
      class="d-flex flex-column justify-content-center align-items-center text-center"
      [ngStyle]="{ height }"
    >
      <p class="fw-semibold fs-5 mb-2 text-secondary">No Records Found!</p>

      <!-- Generic message -->
      <p
        *ngIf="
          formType !== 'PARENT_MASTER' &&
          permittedToAddNew &&
          masterName !== 'Announcement'
        "
        class="text-muted small mb-0"
      >
        Please click <strong>Add {{ masterName }}</strong> to create a new
        record.
        <span *ngIf="isImportFunctional">
          Or click <strong>Import</strong> to upload from an Excel file.
        </span>
      </p>

      <!-- Announcement-specific message -->
      <p
        *ngIf="
          formType !== 'PARENT_MASTER' &&
          permittedToAddNew &&
          masterName === 'Announcement'
        "
        class="text-muted small mb-0"
      >
        Please click <strong>Send New {{ masterName }}</strong> to create one.
        <span *ngIf="isImportFunctional">
          Or click <strong>Import</strong> to upload from an Excel file.
        </span>
      </p>

      <!-- Parent master message -->
      <p
        *ngIf="formType === 'PARENT_MASTER' && permittedToAddNew"
        class="text-muted small mb-0"
      >
        Please add <strong>{{ parentMasterName }}</strong> before adding
        <strong>{{ masterName }}</strong
        >.
      </p>

      <img
        src="/assets/img/no_record_found.png"
        alt="No records illustration"
        class="mt-3 rounded"
        style="height: 35vh;"
      />
    </div>
  `,

  styles: [
    `
      .font-size-large {
        font-size: large;
      }
      img {
        height: 35vh;
      }
      .title-text {
        font-size: 1.4rem;
        font-weight: 800;
        color: #374151;
        margin-bottom: 0.5rem;
      }
    `,
  ],
})
export class NoRecordFoundImageComponent implements OnInit {
  @Input() masterName!: string;
  @Input() isImportFunctional!: boolean;
  @Input() permittedToAddNew!: boolean;
  @Input() parentMasterName!: string;
  @Input() formType!: string;
  @Input() customDisplayHeight!: string;
  height: string = '60vh';

  constructor() {}
  ngOnInit() {
    this.height = this.customDisplayHeight ? this.customDisplayHeight : '60vh';
  }
}
