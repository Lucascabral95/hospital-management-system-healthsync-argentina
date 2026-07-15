import { ComponentFixture, TestBed } from '@angular/core/testing';
import ModalCreateProfileDoctorComponentComponent from './modal-create-profile-doctor-component.component';
import { ServiceDoctor } from '../../../service/service-doctor.service';
import { ReactiveFormsModule } from '@angular/forms';
import { of, NEVER } from 'rxjs';

describe('ModalCreateProfileDoctorComponentComponent', () => {
  let component: ModalCreateProfileDoctorComponentComponent;
  let fixture: ComponentFixture<ModalCreateProfileDoctorComponentComponent>;

  const mockService = {
    createProfileDoctor: jasmine.createSpy('createProfileDoctor').and.returnValue(NEVER)
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalCreateProfileDoctorComponentComponent, ReactiveFormsModule],
      providers: [
        { provide: ServiceDoctor, useValue: mockService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalCreateProfileDoctorComponentComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('doctorID', 123);
    fixture.detectChanges();

    mockService.createProfileDoctor.calls.reset();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not submit if form invalid', () => {
    component.myForm.patchValue({
      specialty: '',
      licenceNumber: ''
    });
    component.myForm.updateValueAndValidity();

    component.onSubmit();

    expect(component.myForm.valid).toBeFalse();
    expect(mockService.createProfileDoctor).not.toHaveBeenCalled();
    expect(component.myForm.touched).toBeTrue();
  });

  it('should call service on valid submit (avoids reload)', () => {
    component.myForm.patchValue({
      specialty: 'Cardiology',
      licenceNumber: '99999'
    });

    mockService.createProfileDoctor.and.returnValue(NEVER);

    component.onSubmit();

    expect(mockService.createProfileDoctor).toHaveBeenCalled();
    expect(component.loadingRequest()).toBeTrue();
  });

  it('should close modal emit', () => {
    let emitted = false;
    component.close.subscribe(v => emitted = !v);
    component.closeModal(false);
    expect(emitted).toBeTrue();
  });
});
