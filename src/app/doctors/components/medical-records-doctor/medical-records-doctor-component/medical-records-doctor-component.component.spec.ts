import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MedicalRecordsDoctorComponentComponent } from './medical-records-doctor-component.component';
import { ServiceDoctor } from '../../../service/service-doctor.service';
import ServiceAuth from '../../../../auth/service/auth.service';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';

describe('MedicalRecordsDoctorComponentComponent', () => {
  let component: MedicalRecordsDoctorComponentComponent;
  let fixture: ComponentFixture<MedicalRecordsDoctorComponentComponent>;

  const mockDoctorService = {
    getMedicalRecordsOfDoctorById: jasmine.createSpy('getMedicalRecordsOfDoctorById').and.returnValue(of([])),
    medicalRecordOfDoctor: signal<any[]>([
      { Patients: { name: 'Juan', last_name: 'Perez' }, diagnosis: 'Flu' },
      { Patients: { name: 'Maria', last_name: 'Gomez' }, diagnosis: 'Cold' }
    ])
  };

  const mockAuthService = {
    rolePersonal: signal('ADMIN')
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedicalRecordsDoctorComponentComponent],
      providers: [
        provideRouter([]),
        { provide: ServiceDoctor, useValue: mockDoctorService },
        { provide: ServiceAuth, useValue: mockAuthService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MedicalRecordsDoctorComponentComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('doctorId', 100);

    mockDoctorService.getMedicalRecordsOfDoctorById.and.returnValue(of([]));

    fixture.detectChanges();
  });

  it('should create and load records', fakeAsync(() => {
    tick();
    expect(component).toBeTruthy();
    expect(mockDoctorService.getMedicalRecordsOfDoctorById).toHaveBeenCalledWith(100, 'desc');
    expect(component.loadingMedicalRecord()).toBeFalse();
  }));

  it('should filter records by patient name', () => {
    component.filteredMedicalRecords.set(mockDoctorService.medicalRecordOfDoctor());

    component.onSearchInput('Juan');

    expect(component.filteredMedicalRecords().length).toBe(1);
    expect(component.filteredMedicalRecords()[0].Patients.name).toBe('Juan');
  });

  it('should reset filter if empty search', () => {
    component.onSearchInput('');
    expect(component.filteredMedicalRecords().length).toBe(2);
  });
});
