import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ModalCrudComponentComponent } from './modal-patch-doctor-component.component';
import { ServiceDoctor } from '../../service/service-doctor.service';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';

describe('ModalCrudComponentComponent', () => {
  let component: ModalCrudComponentComponent;
  let fixture: ComponentFixture<ModalCrudComponentComponent>;
  let serviceDoctorSpy: jasmine.SpyObj<ServiceDoctor>;

  beforeEach(async () => {
    serviceDoctorSpy = jasmine.createSpyObj('ServiceDoctor', ['getDoctorById', 'updateDoctorById']);

    await TestBed.configureTestingModule({
      imports: [ModalCrudComponentComponent, ReactiveFormsModule],
      providers: [
        { provide: ServiceDoctor, useValue: serviceDoctorSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalCrudComponentComponent);
    component = fixture.componentInstance;

    serviceDoctorSpy.getDoctorById.and.returnValue(of({
      full_name: 'Gregory House',
      email: 'house@princeton.com',
      role: 'Diagnostician',
      is_active: true
    } as any));
    serviceDoctorSpy.updateDoctorById.and.returnValue(of({} as any));

    fixture.componentRef.setInput('isIDDoctor', 100);

    fixture.detectChanges();
  });

  it('should create and load doctor data', fakeAsync(() => {
    tick();
    expect(component).toBeTruthy();
    expect(serviceDoctorSpy.getDoctorById).toHaveBeenCalledWith(100);
    expect(component.myForm.value.full_name).toBe('Gregory House');
    expect(component.myForm.value.is_active).toBe('ACTIVE');
  }));

  it('should submit valid form', fakeAsync(() => {
    tick();

    component.myForm.patchValue({ full_name: 'Wilson' });

    component.onSubmit();

    expect(serviceDoctorSpy.updateDoctorById).toHaveBeenCalled();
  }));

  it('should not submit invalid form', () => {
    component.myForm.setErrors({ manualError: true });

    component.onSubmit();

    expect(serviceDoctorSpy.updateDoctorById).not.toHaveBeenCalled();
    expect(component.myForm.touched).toBeTrue();
  });
});
