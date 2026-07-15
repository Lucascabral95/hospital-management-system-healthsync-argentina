import { ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { ModalAddDiagnosisComponent } from './modal-add-diagnosis.component';
import { ServiceIntermnentService } from '../../service/service-intermnent.service';
import { PatientsService } from '../../../patients/service/patients-service.service';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

describe('ModalAddDiagnosisComponent', () => {
  let component: ModalAddDiagnosisComponent;
  let fixture: ComponentFixture<ModalAddDiagnosisComponent>;
  let mockIntermentService: any;
  let mockPatientsService: any;

  beforeEach(async () => {
    mockIntermentService = {
      addDiagnosis: jasmine.createSpy('addDiagnosis').and.returnValue(of({}))
    };

    mockPatientsService = {};

    await TestBed.configureTestingModule({
      imports: [ModalAddDiagnosisComponent, ReactiveFormsModule],
      providers: [
        provideRouter([]),
        { provide: ServiceIntermnentService, useValue: mockIntermentService },
        { provide: PatientsService, useValue: mockPatientsService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalAddDiagnosisComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('intermentID', 123);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not call addDiagnosis if form is invalid', () => {
    component.addDiagnosis();

    expect(mockIntermentService.addDiagnosis).not.toHaveBeenCalled();
    expect(component.addFormDiagnosis.touched).toBeTrue();
  });

  it('should submit form successfully and close modal after timeout', fakeAsync(() => {
    component.addFormDiagnosis.setValue({
      code: 'A001',
      description: 'Test Diagnosis',
      category: 'Test Category'
    });

    let closeEmitted = false;
    component.close.subscribe(() => closeEmitted = true);

    component.addDiagnosis();

    expect(mockIntermentService.addDiagnosis).toHaveBeenCalledWith(123, {
      code: 'A001',
      description: 'Test Diagnosis',
      category: 'Test Category'
    });

    expect(component.successRequest()).toBeTrue();

    tick(2500);

    expect(closeEmitted).toBeTrue();

    flush();
  }));

  it('should handle error and close immediately', () => {
    component.addFormDiagnosis.setValue({
      code: 'A001',
      description: 'Test Diagnosis',
      category: 'Test Category'
    });

    const errorResponse = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });

    mockIntermentService.addDiagnosis.and.returnValue(throwError(() => errorResponse));

    let closeEmitted = false;
    component.close.subscribe(() => closeEmitted = true);

    component.addDiagnosis();

    expect(mockIntermentService.addDiagnosis).toHaveBeenCalled();
    expect(closeEmitted).toBeTrue();
    expect(component.successRequest()).toBeFalse();
  });
});
