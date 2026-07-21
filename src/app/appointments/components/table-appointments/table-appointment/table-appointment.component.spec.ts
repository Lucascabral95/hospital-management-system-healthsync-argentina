import { ComponentFixture, TestBed } from '@angular/core/testing';
import TableAppointmentComponent from './table-appointment.component';
import ServiceAppointments from '../../../service/appointments-service.service';

describe('TableAppointmentComponent', () => {
  let component: TableAppointmentComponent;
  let fixture: ComponentFixture<TableAppointmentComponent>;
  let serviceAppointmentsSpy: jasmine.SpyObj<ServiceAppointments>;

  beforeEach(async () => {
    serviceAppointmentsSpy = jasmine.createSpyObj('ServiceAppointments', ['updateStatusCompleted', 'updateStatusInProgress', 'cancelAppointment']);

    await TestBed.configureTestingModule({
      imports: [TableAppointmentComponent],
      providers: [
        { provide: ServiceAppointments, useValue: serviceAppointmentsSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TableAppointmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call updateStatusCompleted with correct id', () => {
    const id = 123;
    component.onUpdateStatusCompleted(id);
    expect(serviceAppointmentsSpy.updateStatusCompleted).toHaveBeenCalledWith(id);
  });

  it('should call updateStatusInProgress with correct id', () => {
    const id = 456;
    component.onUpdateStatusInProgress(id);
    expect(serviceAppointmentsSpy.updateStatusInProgress).toHaveBeenCalledWith(id);
  });

  it('should call cancelAppointment with correct id', () => {
    const id = 789;
    component.onCancel(id);
    expect(serviceAppointmentsSpy.cancelAppointment).toHaveBeenCalledWith(id);
  });

  it('should treat COMPLETED, CANCELLED and NO_SHOW as final statuses', () => {
    expect(component.isFinalStatus('COMPLETED')).toBeTrue();
    expect(component.isFinalStatus('CANCELLED')).toBeTrue();
    expect(component.isFinalStatus('NO_SHOW')).toBeTrue();
    expect(component.isFinalStatus('PENDING')).toBeFalse();
  });
});
