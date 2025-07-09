import { Component } from "@angular/core";
import { ICellRendererAngularComp } from "ag-grid-angular";

@Component({
  standalone: true,
  template: `
    <div [hidden]="params.data.isSystem">
      <button
        type="button"
        class="btn btn-link edit-delete-button-renderer px-1"
        [hidden]="params?.data?.type !== 'CONTENT'"
        (click)="onView($event)"
      >
        <!-- SVG omitted for brevity -->
        View
      </button>
      <span [hidden]="params?.data?.type !== 'CONTENT'">|</span>
      <button
        type="button"
        [attr.data-testid]="'edit-btn-' + (params?.data.name || '')"
        class="btn btn-link edit-delete-button-renderer px-1"
        [hidden]="params?.data?.disableEdit"
        (click)="onEdit($event)"
      >
        <span [hidden]="params.data.userFileName">
          <!-- SVG omitted for brevity -->
        </span>
        <i class="fa fa-download pe-1" [hidden]="!params.data.userFileName"></i>
        {{
          params?.data?.userFileName || params?.data?.type === "CONTENT"
            ? "Download"
            : "Edit"
        }}
      </button>
      <span [hidden]="params?.data?.disableEdit || params?.data?.disableDelete">|</span>
      <button
        type="button"
        [attr.data-testid]="'delete-btn-' + (params?.data.name || '')"
        class="btn btn-link edit-delete-button-renderer text-danger px-1"
        [hidden]="params?.data?.disableDelete"
        (click)="onDelete($event)"
      >
        <!-- SVG omitted for brevity -->
        Delete
      </button>
    </div>
  `,
})
export class EditDeleteRendererComponent implements ICellRendererAngularComp {
  params: any;

  agInit(params: any): void {
    this.params = params;
  }

  refresh(params?: any): boolean {
    return true;
  }

  onEdit($event: Event) {
    if (this.params.onEdit instanceof Function) {
      this.params.onEdit(this.params.data);
    }
  }

  onView($event: Event) {
    if (this.params.onView instanceof Function) {
      this.params.onView(this.params.data);
    }
  }

  onDelete($event: Event) {
    if (this.params.onDelete instanceof Function) {
      this.params.onDelete(this.params.data);
    }
  }
}