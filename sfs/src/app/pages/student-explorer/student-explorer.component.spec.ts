import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentExplorerComponent } from './student-explorer.component';

describe('StudentExplorerComponent', () => {
  let component: StudentExplorerComponent;
  let fixture: ComponentFixture<StudentExplorerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentExplorerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentExplorerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
