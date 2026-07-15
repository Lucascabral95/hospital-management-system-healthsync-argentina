import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorComponentMedicalRecordsComponent } from './error-component-medical-records.component';

describe('ErrorComponentMedicalRecordsComponent', () => {
  let component: ErrorComponentMedicalRecordsComponent;
  let fixture: ComponentFixture<ErrorComponentMedicalRecordsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorComponentMedicalRecordsComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorComponentMedicalRecordsComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('medicalErrors', {});
    fixture.componentRef.setInput('medicalMessage', 'Error loading records');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
