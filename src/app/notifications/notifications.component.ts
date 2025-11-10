import { Component, OnInit } from '@angular/core';

interface NotificationItem {
  content: string;
  time: string;
}

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss'],
})
export class NotificationsComponent implements OnInit {
  notifications: NotificationItem[] = [];

  ngOnInit() {
    this.notifications = [
      {
        content:
          'Service request received for Haridwar project — plumbing and electrical maintenance required at Site A.',
        time: '19/05/2025 09:15 AM',
      },
      {
        content:
          'Material requisition submitted for Haridwar construction unit — 50 bags of cement and 20 steel rods requested for urgent delivery.',
        time: '19/05/2025 10:30 AM',
      },
      {
        content:
          'Follow-up: Vendor confirmation pending for Haridwar site equipment repair service.',
        time: '19/05/2025 12:45 PM',
      },
      {
        content:
          'Material request approved — delivery scheduled for tomorrow morning at Haridwar main warehouse.',
        time: '19/05/2025 02:10 PM',
      },
    ];
  }
}
