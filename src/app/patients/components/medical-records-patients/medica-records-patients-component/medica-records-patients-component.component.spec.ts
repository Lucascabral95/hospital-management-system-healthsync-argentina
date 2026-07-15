import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MedicaRecordsPatientsComponentComponent } from './medica-records-patients-component.component';
import { PatientsService } from '../../../service/patients-service.service';
import { of } from 'rxjs';
import { provideRouter } from '@angular/router';
import ServiceAuth from '../../../../auth/service/auth.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('MedicaRecordsPatientsComponentComponent', () => {
  let component: MedicaRecordsPatientsComponentComponent;
  let fixture: ComponentFixture<MedicaRecordsPatientsComponentComponent>;
  let patientsServiceSpy: jasmine.SpyObj<PatientsService>;
  let authServiceSpy: jasmine.SpyObj<ServiceAuth>;

  beforeEach(async () => {
    patientsServiceSpy = jasmine.createSpyObj('PatientsService', ['getMedicalRecordsPatientsById', 'medicalRecordOfPatientCache']);
    authServiceSpy = jasmine.createSpyObj('ServiceAuth', ['rolePersonal']);

    // Configurar valores por defecto del spy para evitar errores
    authServiceSpy.rolePersonal.and.returnValue('ADMIN');

    await TestBed.configureTestingModule({
      imports: [MedicaRecordsPatientsComponentComponent],
      providers: [
        provideRouter([]),
        // 1. Proveer HttpClient para calmar cualquier dependencia interna real
        provideHttpClient(),
        provideHttpClientTesting(),
        // 2. Mocks explícitos
        { provide: PatientsService, useValue: patientsServiceSpy },
        { provide: ServiceAuth, useValue: authServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MedicaRecordsPatientsComponentComponent);
    component = fixture.componentInstance;

    // Mocks iniciales para el ngOnInit / effect
    patientsServiceSpy.getMedicalRecordsPatientsById.and.returnValue(of([]));
    patientsServiceSpy.medicalRecordOfPatientCache.and.returnValue([
      { diagnosis: 'Flu', treatment: 'Rest' } as any,
      { diagnosis: 'Broken Arm', treatment: 'Cast' } as any
    ]);

    fixture.componentRef.setInput('patientId', 1);
    fixture.detectChanges();
  });

  it('should create and load records on init', fakeAsync(() => {
    tick();
    expect(component).toBeTruthy();
    expect(patientsServiceSpy.getMedicalRecordsPatientsById).toHaveBeenCalledWith(1, 'desc');
    expect(component.loadingMedicalRecords()).toBeFalse();
  }));

  it('should filter records correctly', () => {
    component.patientsFiltered.set(patientsServiceSpy.medicalRecordOfPatientCache());

    component.onSearchInput('flu');
    expect(component.patientsFiltered().length).toBe(1);
    expect(component.patientsFiltered()[0].diagnosis).toBe('Flu');
  });

  it('should reset filter if search is empty', () => {
    component.onSearchInput('');
    expect(component.patientsFiltered().length).toBe(2);
  });
});
