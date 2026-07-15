import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ModalCreatePatientsComponentComponent } from './modal-create-patients-component.component';
import { PatientsService } from '../../../service/patients-service.service';
import { of } from 'rxjs';

describe('ModalCreatePatientsComponentComponent', () => {
  let component: ModalCreatePatientsComponentComponent;
  let fixture: ComponentFixture<ModalCreatePatientsComponentComponent>;
  let patientsServiceSpy: jasmine.SpyObj<PatientsService>;

  beforeEach(async () => {
    patientsServiceSpy = jasmine.createSpyObj('PatientsService', ['createPatient']);

    await TestBed.configureTestingModule({
      imports: [ModalCreatePatientsComponentComponent],
      providers: [
        { provide: PatientsService, useValue: patientsServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalCreatePatientsComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not call service if form is invalid', () => {
    component.addPatient();
    expect(patientsServiceSpy.createPatient).not.toHaveBeenCalled();
    expect(component.myForm.touched).toBeTrue();
  });

  it('should call createPatient when form is valid', fakeAsync(() => {
    component.myForm.patchValue({
      dni: '123', name: 'Test', last_name: 'User',
      date_born: '2000-01-01', gender: 'Male',
      phone: '123456', email: 'test@test.com',
      street: 'St', city: 'City', state: 'State',
      zip_code: '000', country: 'Country'
    });

    patientsServiceSpy.createPatient.and.returnValue(of({} as any));

    spyOn(window, 'setTimeout');

    component.addPatient();

    expect(patientsServiceSpy.createPatient).toHaveBeenCalled();
    expect(component.createdPatient()).toBeTrue();
  }));

  it('should emit close event', () => {
    let emittedVal: boolean | undefined;
    component.close.subscribe(val => emittedVal = val);

    component.closeModal(false);
    expect(emittedVal).toBeFalse();
  });
});
