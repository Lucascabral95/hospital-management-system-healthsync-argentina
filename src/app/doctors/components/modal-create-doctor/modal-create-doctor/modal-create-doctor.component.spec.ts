import { ComponentFixture, TestBed } from '@angular/core/testing';
import ModalCreateDoctorComponent from './modal-create-doctor.component';
import ServiceAuth from '../../../../auth/service/auth.service';
import { ServiceDoctor } from '../../../service/service-doctor.service';
import { ReactiveFormsModule } from '@angular/forms';
import { NEVER } from 'rxjs';

describe('ModalCreateDoctorComponent', () => {
  let component: ModalCreateDoctorComponent;
  let fixture: ComponentFixture<ModalCreateDoctorComponent>;

  const mockAuthService = {
    register: jasmine.createSpy('register').and.returnValue(NEVER)
  };

  const mockDoctorService = {
    onClearDoctorsCache: jasmine.createSpy('onClearDoctorsCache')
  };

  beforeEach(async () => {
    mockAuthService.register.calls.reset();
    mockDoctorService.onClearDoctorsCache.calls.reset();

    await TestBed.configureTestingModule({
      imports: [ModalCreateDoctorComponent, ReactiveFormsModule],
      providers: [
        { provide: ServiceAuth, useValue: mockAuthService },
        { provide: ServiceDoctor, useValue: mockDoctorService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalCreateDoctorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not submit invalid form', () => {
    component.myForm.setValue({
      full_name: '',
      email: '',
      role: '',
      password: ''
    });

    component.myForm.updateValueAndValidity();

    component.onSubmit();

    expect(mockAuthService.register).not.toHaveBeenCalled();
    expect(component.myForm.valid).toBeFalse();
  });

  it('should call register on valid form (avoids reload)', () => {
    component.myForm.setValue({
      full_name: 'Gregory House',
      email: 'house@hospital.com',
      role: 'ADMIN',
      password: 'Password123!'
    });
    component.myForm.updateValueAndValidity();

    mockAuthService.register.and.returnValue(NEVER);

    component.onSubmit();

    expect(mockAuthService.register).toHaveBeenCalled();
    expect(component.loadingRequest()).toBeTrue();
  });
});
