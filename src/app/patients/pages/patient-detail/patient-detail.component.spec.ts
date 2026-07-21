import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import PatientDetailComponent from './patient-detail.component';
import { PatientsService } from '../../service/patients-service.service';
import ServiceAuth from '../../../auth/service/auth.service';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

describe('PatientDetailComponent', () => {
  let component: PatientDetailComponent;
  let fixture: ComponentFixture<PatientDetailComponent>;
  let patientsServiceSpy: jasmine.SpyObj<PatientsService>;
  let authServiceSpy: jasmine.SpyObj<ServiceAuth>;
  let router: Router;

  beforeEach(async () => {
    patientsServiceSpy = jasmine.createSpyObj('PatientsService', [
      'getPatientsById',
      'onClearPatientByIdCache',
      'getMedicalRecordsPatientsById'
    ]);

    authServiceSpy = jasmine.createSpyObj('ServiceAuth', ['rolePersonal']);
    authServiceSpy.rolePersonal.and.returnValue('ADMIN');

    await TestBed.configureTestingModule({
      imports: [PatientDetailComponent],
      providers: [
        provideRouter([{ path: 'detail', component: PatientDetailComponent }]),
        { provide: PatientsService, useValue: patientsServiceSpy },
        { provide: ServiceAuth, useValue: authServiceSpy }
      ]
    }).compileComponents();

    patientsServiceSpy.getMedicalRecordsPatientsById.and.returnValue(of([]));

    router = TestBed.inject(Router);
    await router.navigate(['detail'], { queryParams: { id: '123' } });

    fixture = TestBed.createComponent(PatientDetailComponent);
    component = fixture.componentInstance;

    patientsServiceSpy.getPatientsById.and.returnValue(of({ id: 123, name: 'Test' } as any));

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update currentID signal from query params', fakeAsync(() => {
    tick();
    expect(component.currentID()).toBe(123);
  }));

  it('should load patient data when ID is present', fakeAsync(() => {
    tick();
    expect(patientsServiceSpy.getPatientsById).toHaveBeenCalledWith(123);
    expect(component.patientsDetails()).toEqual({ id: 123, name: 'Test' } as any);
    expect(component.loading()).toBeFalse();
  }));

  it('should handle service error correctly', fakeAsync(() => {
    component.loading.set(true);
    const errorResponse = new HttpErrorResponse({ status: 404, statusText: 'Not Found' });
    patientsServiceSpy.getPatientsById.and.returnValue(throwError(() => errorResponse));

    component.loadPatientData(999);
    tick();

    expect(component.loading()).toBeFalse();
    expect(component.errorRequest()).toBe(errorResponse);
  }));

    it('should reload data when modal closes (previousModalState logic)', fakeAsync(() => {
    component.isOpenModal.set(true);
    component['previousModalState'] = true;

    fixture.detectChanges();
    tick();

    patientsServiceSpy.getPatientsById.calls.reset();
    patientsServiceSpy.onClearPatientByIdCache.calls.reset();

    component.isOpenModal.set(false);

    patientsServiceSpy.getPatientsById.and.returnValue(of({ id: 123, name: 'Reloaded' } as any));

    fixture.detectChanges();
    tick();

    expect(patientsServiceSpy.onClearPatientByIdCache).toHaveBeenCalledWith(123);
    expect(patientsServiceSpy.getPatientsById).toHaveBeenCalledWith(123);
  }));


  it('should not load data if ID is undefined', () => {
    patientsServiceSpy.getPatientsById.calls.reset();
    component.loadPatientData(undefined);
    expect(patientsServiceSpy.getPatientsById).not.toHaveBeenCalled();
  });

  it('should call window.print when printPage is invoked', () => {
    spyOn(window, 'print');
    component.printPage();
    expect(window.print).toHaveBeenCalled();
  });
});
