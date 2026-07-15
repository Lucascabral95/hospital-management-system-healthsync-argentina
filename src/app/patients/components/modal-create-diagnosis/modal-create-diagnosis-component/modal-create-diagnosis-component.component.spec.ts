import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ModalCreateDiagnosisComponentComponent } from './modal-create-diagnosis-component.component';
import { PatientsService } from '../../../service/patients-service.service';
import { ServiceDoctor } from '../../../../doctors/service/service-doctor.service';
import { ServiceIntermnentService } from '../../../../interment/service/service-intermnent.service';
import ServiceAuth from '../../../../auth/service/auth.service';
import { provideRouter, Router } from '@angular/router';
import { of, NEVER } from 'rxjs';
import { ReactiveFormsModule } from '@angular/forms';
import { signal } from '@angular/core';

describe('ModalCreateDiagnosisComponentComponent', () => {
  let component: ModalCreateDiagnosisComponentComponent;
  let fixture: ComponentFixture<ModalCreateDiagnosisComponentComponent>;
  let patientsServiceSpy: jasmine.SpyObj<PatientsService>;
  let doctorServiceSpy: jasmine.SpyObj<ServiceDoctor>;
  let intermentServiceSpy: jasmine.SpyObj<ServiceIntermnentService>;
  let authServiceSpy: jasmine.SpyObj<ServiceAuth>;
  let router: Router;

  beforeEach(async () => {
    patientsServiceSpy = jasmine.createSpyObj('PatientsService', ['getPatientsById', 'addDiagnosisPatient']);
    patientsServiceSpy.cachePatientsDetail = new Map();

    doctorServiceSpy = jasmine.createSpyObj('ServiceDoctor', ['getDoctorForIdJwt', 'doctorIdAuth']);
    intermentServiceSpy = jasmine.createSpyObj('ServiceIntermnentService', ['']);
    authServiceSpy = jasmine.createSpyObj('ServiceAuth', ['idPersonal']);

    await TestBed.configureTestingModule({
      imports: [ModalCreateDiagnosisComponentComponent, ReactiveFormsModule],
      providers: [
        provideRouter([{ path: '', component: ModalCreateDiagnosisComponentComponent }]),
        { provide: PatientsService, useValue: patientsServiceSpy },
        { provide: ServiceDoctor, useValue: doctorServiceSpy },
        { provide: ServiceIntermnentService, useValue: intermentServiceSpy },
        { provide: ServiceAuth, useValue: authServiceSpy },
      ]
    }).compileComponents();

    authServiceSpy.idPersonal.and.returnValue(1);
    doctorServiceSpy.doctorIdAuth.and.returnValue(1);
    doctorServiceSpy.getDoctorForIdJwt.and.returnValue(of({} as any));
    patientsServiceSpy.getPatientsById.and.returnValue(of({} as any));
    patientsServiceSpy.addDiagnosisPatient.and.returnValue(NEVER);

    router = TestBed.inject(Router);
    await router.navigate([''], { queryParams: { id: '123' } });

    fixture = TestBed.createComponent(ModalCreateDiagnosisComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and initialize data from query params', fakeAsync(() => {
    tick();
    expect(component).toBeTruthy();
    expect(component.patientID()).toBe(123);
  }));

  it('should return patient name if in cache', () => {
    patientsServiceSpy.cachePatientsDetail.set('123', { name: 'Juan', last_name: 'Perez' } as any);
    Object.defineProperty(component, 'patientID', { value: signal(123) });
    expect(component.pacienteNombre()).toBe('Juan Perez');
  });

  it('should create diagnosis when form is valid (avoids reload)', () => {
    Object.defineProperty(component, 'patientID', { value: signal(123) });

    component.myForm.setValue({
      reasonForVisit: 'Fever',
      diagnosis: 'Flu',
      treatment: 'Rest'
    });

    patientsServiceSpy.addDiagnosisPatient.and.returnValue(NEVER);

    component.createDiagnosis();

    expect(patientsServiceSpy.addDiagnosisPatient).toHaveBeenCalled();
    expect(component.diagnosisCreated()).toBeTrue();
  });

  it('should not create diagnosis if form is invalid', () => {
    component.myForm.setValue({ reasonForVisit: '', diagnosis: '', treatment: '' });
    component.createDiagnosis();
    expect(patientsServiceSpy.addDiagnosisPatient).not.toHaveBeenCalled();
  });
});
