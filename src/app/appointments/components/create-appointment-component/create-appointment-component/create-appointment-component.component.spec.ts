import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CreateAppointmentComponentComponent } from './create-appointment-component.component';
import ServiceAppointments from '../../../service/appointments-service.service';
import { PatientsService } from '../../../../patients/service/patients-service.service';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { Specialties } from '../../../interfaces/specialties.enum';
import { signal } from '@angular/core';

describe('CreateAppointmentComponentComponent', () => {
  let component: CreateAppointmentComponentComponent;
  let fixture: ComponentFixture<CreateAppointmentComponentComponent>;
  let serviceAppointmentsSpy: jasmine.SpyObj<ServiceAppointments>;
  let patientsServiceSpy: jasmine.SpyObj<PatientsService>;

  beforeEach(async () => {
    serviceAppointmentsSpy = jasmine.createSpyObj('ServiceAppointments', ['createAppointment']);

    (serviceAppointmentsSpy as any).specialties = signal<string[]>(['Cardiology', 'Neurology']);

    patientsServiceSpy = jasmine.createSpyObj('PatientsService', ['getDataPatientForAppointment']);

    await TestBed.configureTestingModule({
      imports: [CreateAppointmentComponentComponent, ReactiveFormsModule],
      providers: [
        { provide: ServiceAppointments, useValue: serviceAppointmentsSpy },
        { provide: PatientsService, useValue: patientsServiceSpy },
        FormBuilder
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateAppointmentComponentComponent);
    component = fixture.componentInstance;

    patientsServiceSpy.getDataPatientForAppointment.and.returnValue(of({ id: 1, name: 'Pepe' } as any));

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch patient data when DNI signal changes', fakeAsync(() => {
    component.dni.set('12345678');

    fixture.detectChanges();
    tick();

    expect(patientsServiceSpy.getDataPatientForAppointment).toHaveBeenCalledWith('12345678');
    expect(component.dataPatient()).toEqual({ id: 1, name: 'Pepe' } as any);
    expect(component.loading()).toBeFalse();
  }));

  it('should handle error fetching patient data', fakeAsync(() => {
    const error = new HttpErrorResponse({ status: 404 });
    patientsServiceSpy.getDataPatientForAppointment.and.returnValue(throwError(() => error));

    component.dni.set('99999999');
    fixture.detectChanges();
    tick();

    expect(component.errors()).toBe(error);
    expect(component.dataPatient()).toBeNull();
    expect(component.loading()).toBeFalse();
  }));

  it('should create appointment if form is valid and patient data exists', () => {
    component.dataPatient.set({ id: 10, name: 'Test Patient' } as any);
    component.myForm.patchValue({ specialty: 'Cardiology' as unknown as Specialties });

    component.onCreateAppointment();

    expect(serviceAppointmentsSpy.createAppointment).toHaveBeenCalledWith({
      patientsId: 10,
      specialty: 'Cardiology' as unknown as Specialties
    });
  });

  it('should NOT create appointment if form is invalid', () => {
    component.dataPatient.set({ id: 10 } as any);
    component.myForm.patchValue({ specialty: null });

    component.onCreateAppointment();

    expect(serviceAppointmentsSpy.createAppointment).not.toHaveBeenCalled();
    expect(component.myForm.touched).toBeTrue();
  });

  it('should emit close event', () => {
    let emittedValue: boolean | undefined;
    component.close.subscribe(val => emittedValue = val);

    component.closeModal(false);

    expect(emittedValue).toBeFalse();
  });
});
