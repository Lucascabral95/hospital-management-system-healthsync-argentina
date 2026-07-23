import { ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import PatientAppointmentComponent from './patient-appointment.component';
import { PatientsService } from '../../../../patients/service/patients-service.service';
import ServiceAppointments from '../../../service/appointments-service.service';
import { of } from 'rxjs';

describe('PatientAppointmentComponent', () => {
  let fixture: ComponentFixture<PatientAppointmentComponent>;
  let component: PatientAppointmentComponent;

  const patientsServiceMock = {
    // Importante: siempre devolver un Observable en TODAS las llamadas del effect (incluida la inicial con '')
    getDataPatientForAppointment: jasmine.createSpy('getDataPatientForAppointment')
      .and.callFake((dni: string) => {
        if (!dni) {
          return of({ id: null, name: '', last_name: '', dni: '', date_born: new Date() });
        }
        return of({ id: 1, name: 'John', last_name: 'Doe', dni, date_born: new Date() });
      }),
  };

  const mockDoctors = [{ id: 7, specialty: 'Clinician', auth: { id: 1, full_name: 'Dr. House' } }];
  const mockSlots = ['2099-01-05T09:00:00.000Z', '2099-01-05T09:30:00.000Z'];

  const appointmentsServiceMock = {
    specialties: () => ['Clinician'],
    // Simula el ack del socket: invoca el callback como haría el servidor al crear el turno.
    createAppointment: jasmine.createSpy('createAppointment')
      .and.callFake((_dto: unknown, onCreated?: (created: unknown) => void) => {
        onCreated?.({ id: 99 });
      }),
    getDoctorsBySpecialty: jasmine.createSpy('getDoctorsBySpecialty').and.returnValue(of(mockDoctors)),
    getAvailableSlots: jasmine.createSpy('getAvailableSlots').and.returnValue(of(mockSlots)),
  };

  beforeEach(async () => {
    patientsServiceMock.getDataPatientForAppointment.calls.reset();
    appointmentsServiceMock.createAppointment.calls.reset();
    appointmentsServiceMock.createAppointment.and.callFake((_dto: unknown, onCreated?: (created: unknown) => void) => {
      onCreated?.({ id: 99 });
    });
    appointmentsServiceMock.getDoctorsBySpecialty.calls.reset();
    appointmentsServiceMock.getAvailableSlots.calls.reset();

    await TestBed.configureTestingModule({
      // PatientAppointmentComponent es standalone, se importa directamente
      imports: [PatientAppointmentComponent],
      providers: [
        { provide: PatientsService, useValue: patientsServiceMock },
        { provide: ServiceAppointments, useValue: appointmentsServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PatientAppointmentComponent);
    component = fixture.componentInstance;
  });

  it('should create', fakeAsync(() => {
    fixture.detectChanges(); // dispara el effect inicial con dni ''
    tick(300);
    fixture.detectChanges();
    expect(component).toBeTruthy();
    flush();
  }));

  it('should fetch doctors when a specialty is chosen', fakeAsync(() => {
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();

    component.myForm.setValue({ specialty: 'Clinician', website: '' });
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(appointmentsServiceMock.getDoctorsBySpecialty).toHaveBeenCalledWith('Clinician');
    expect(component.doctors()).toEqual(mockDoctors as any);
    flush();
  }));

  it('should fetch slots when a doctor and date are chosen', fakeAsync(() => {
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();

    component.myForm.setValue({ specialty: 'Clinician', website: '' });
    tick();
    fixture.detectChanges();

    component.onSelectDoctor('7');
    component.onSelectDate('2099-01-05');
    tick();
    fixture.detectChanges();

    expect(appointmentsServiceMock.getAvailableSlots).toHaveBeenCalledWith(7, '2099-01-05');
    expect(component.slots()).toEqual(mockSlots);
    flush();
  }));

  it('should submit when patient, doctor and slot are all selected', fakeAsync(() => {
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();

    component.dni.set('123');
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();

    component.myForm.setValue({ specialty: 'Clinician', website: '' });
    tick();
    fixture.detectChanges();

    component.onSelectDoctor('7');
    component.onSelectDate('2099-01-05');
    tick();
    fixture.detectChanges();

    component.onSelectSlot(mockSlots[0]);
    fixture.detectChanges();

    expect(component.canSubmit()).toBeTrue();

    component.onSubmit();
    fixture.detectChanges();

    expect(appointmentsServiceMock.createAppointment).toHaveBeenCalledWith(
      jasmine.objectContaining({ patientsId: 1, doctorId: 7, scheduledAt: mockSlots[0] }),
      jasmine.any(Function),
    );
    // El mock invoca el ack: se muestra éxito y el código de referencia
    expect(component.referenceCode()).toBeTruthy();
    expect(component.toastStatusCode().message).toBe('Turno solicitado con exito');

    // Avanzar el timeout interno (2500ms) para resetear señales/form
    tick(2500);
    fixture.detectChanges();

    expect(component.dni()).toBe('');
    expect(component.myForm.value).toEqual({ specialty: null, website: null });
    flush();
  }));

  it('should show an error toast when the server never acknowledges the create (rate limit/rejection)', fakeAsync(() => {
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();

    component.dni.set('123');
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();

    component.myForm.setValue({ specialty: 'Clinician', website: '' });
    tick();
    fixture.detectChanges();

    component.onSelectDoctor('7');
    component.onSelectDate('2099-01-05');
    tick();
    fixture.detectChanges();

    component.onSelectSlot(mockSlots[0]);
    fixture.detectChanges();

    expect(component.canSubmit()).toBeTrue();

    // El servidor rechaza el mensaje: el ack nunca se invoca.
    appointmentsServiceMock.createAppointment.and.callFake(() => {});

    component.onSubmit();
    fixture.detectChanges();

    expect(component.referenceCode()).toBeNull();

    tick(2500);
    fixture.detectChanges();

    expect(component.toastStatusCode().message).toBe('No se pudo solicitar el turno. Intentá más tarde.');
    flush();
  }));

  it('should not emit anything (but fake success) when the honeypot field is filled', fakeAsync(() => {
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();

    component.dni.set('123');
    tick(300);
    fixture.detectChanges();

    // Un bot completaría también el campo invisible "website".
    component.myForm.setValue({ specialty: 'Clinician', website: 'http://spam-bot' });
    tick();
    fixture.detectChanges();

    component.onSelectDoctor('7');
    component.onSelectDate('2099-01-05');
    tick();
    fixture.detectChanges();

    component.onSelectSlot(mockSlots[0]);
    fixture.detectChanges();

    component.onSubmit();
    fixture.detectChanges();

    expect(appointmentsServiceMock.createAppointment).not.toHaveBeenCalled();
    expect(component.toastStatusCode().message).toBe('Turno solicitado con exito');

    tick(2500);
    flush();
  }));

  it('should not submit when the doctor/slot were never selected', fakeAsync(() => {
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();

    component.dni.set('123');
    tick(300);
    fixture.detectChanges();

    component.myForm.setValue({ specialty: 'Clinician', website: '' });
    tick();
    fixture.detectChanges();

    spyOn(window, 'alert');
    component.onSubmit();
    fixture.detectChanges();

    expect(appointmentsServiceMock.createAppointment).not.toHaveBeenCalled();

    tick(2500);
    flush();
  }));
});
