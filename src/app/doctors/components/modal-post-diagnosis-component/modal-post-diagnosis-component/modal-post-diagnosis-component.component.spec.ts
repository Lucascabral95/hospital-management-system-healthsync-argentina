import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ModalPostDiagnosisComponentComponent } from './modal-post-diagnosis-component.component';
import { ServiceDoctor } from '../../../service/service-doctor.service';
import { of } from 'rxjs';

describe('ModalPostDiagnosisComponentComponent', () => {
  let component: ModalPostDiagnosisComponentComponent;
  let fixture: ComponentFixture<ModalPostDiagnosisComponentComponent>;
  let serviceDoctorSpy: jasmine.SpyObj<ServiceDoctor>;

  beforeEach(async () => {
    serviceDoctorSpy = jasmine.createSpyObj('ServiceDoctor', ['getMedicalRecordsOfDoctorById']);

    await TestBed.configureTestingModule({
      imports: [ModalPostDiagnosisComponentComponent],
      providers: [
        { provide: ServiceDoctor, useValue: serviceDoctorSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalPostDiagnosisComponentComponent);
    component = fixture.componentInstance;

    serviceDoctorSpy.getMedicalRecordsOfDoctorById.and.returnValue(of([]));

    fixture.componentRef.setInput('doctorId', 1);

    fixture.detectChanges();
  });

  it('should create and call service on init', fakeAsync(() => {
    tick();
    expect(component).toBeTruthy();
    expect(serviceDoctorSpy.getMedicalRecordsOfDoctorById).toHaveBeenCalledWith(1);
  }));

  it('should emit close event', () => {
    let closed = false;
    component.close.subscribe(v => closed = !v);

    component.closeModal(false);
    expect(closed).toBeTrue();
  });
});
