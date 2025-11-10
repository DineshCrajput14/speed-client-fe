import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationsBlockComponent } from './notifications-block.component';

describe('NotificationsBlockComponent', () => {
  let component: NotificationsBlockComponent;
  let fixture: ComponentFixture<NotificationsBlockComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NotificationsBlockComponent]
    });
    fixture = TestBed.createComponent(NotificationsBlockComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
