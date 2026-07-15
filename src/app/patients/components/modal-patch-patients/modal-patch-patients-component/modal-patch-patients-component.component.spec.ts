import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import ModalPatchPatientsComponentComponent from './modal-patch-patients-component.component';
import { PatientsService } from '../../../service/patients-service.service';
import { of } from 'rxjs';

describe('ModalPatchPatientsComponentComponent', () => {
  let component: ModalPatchPatientsComponentComponent;
  let fixture: ComponentFixture<ModalPatchPatientsComponentComponent>;
  let patientsServiceSpy: jasmine.SpyObj<PatientsService>;

  beforeEach(async () => {
    patientsServiceSpy = jasmine.createSpyObj('PatientsService', ['getPatientsById', 'updatePatientById']);

    await TestBed.configureTestingModule({
      imports: [ModalPatchPatientsComponentComponent],
      providers: [
        { provide: PatientsService, useValue: patientsServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalPatchPatientsComponentComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('isIDPatient', 1);

    const mockPatient = {
      dni: '123', name: 'Juan', last_name: 'Perez',
      date_born: '1990-01-01', gender: 'Male',
      phone: '555', email: 'juan@test.com'
    };
    patientsServiceSpy.getPatientsById.and.returnValue(of(mockPatient as any));
    patientsServiceSpy.updatePatientById.and.returnValue(of({} as any));

    fixture.detectChanges();
  });

  it('should create and load patient data on init', fakeAsync(() => {
    tick();
    expect(component).toBeTruthy();
    expect(patientsServiceSpy.getPatientsById).toHaveBeenCalledWith(1);
    expect(component.myForm.value.name).toBe('Juan');
  }));

  it('should submit form when valid', fakeAsync(() => {
    tick();

    component.myForm.patchValue({ name: 'Juan Modified' });
    component.myForm.markAsDirty();

    component.onSubmit();

    expect(patientsServiceSpy.updatePatientById).toHaveBeenCalled();
  }));

  it('should emit close event when closing modal', () => {
    let emitted = false;
    component.close.subscribe(val => emitted = !val);

    component.closeModal();
    expect(emitted).toBeTrue();
  });
});
