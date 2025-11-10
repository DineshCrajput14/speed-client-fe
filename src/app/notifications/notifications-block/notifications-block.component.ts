import { AfterViewInit, Component, Input } from '@angular/core';

@Component({
  selector: 'app-notifications-block',
  templateUrl: './notifications-block.component.html',
  styleUrls: ['./notifications-block.component.scss'],
})
export class NotificationsBlockComponent implements AfterViewInit {
  @Input() notifications: any[] = [];
  showNotificationBlocks = false;

  ngAfterViewInit() {
    if (this.notifications?.length > 0) {
      this.showNotificationBlocks = true;
    }
  }
}
