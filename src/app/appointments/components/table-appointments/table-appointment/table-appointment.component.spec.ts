import { ComponentFixture, TestBed } from '@angular/core/testing';
import TableAppointmentComponent from './table-appointment.component';
import ServiceAppointments from '../../../service/appointments-service.service';
import { NoShowRiskLevel } from '../../../../insights/interfaces/insights.interface';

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

  it('should return a risk badge for HIGH and MEDIUM levels', () => {
    fixture.componentRef.setInput('riskLevels', new Map<number, NoShowRiskLevel>([[1, 'HIGH'], [2, 'MEDIUM']]));
    fixture.detectChanges();

    expect(component.getRiskBadge(1)).toEqual({ label: 'Riesgo alto', class: 'bg-error/15 text-error' });
    expect(component.getRiskBadge(2)).toEqual({ label: 'Riesgo medio', class: 'bg-warning/15 text-warning' });
  });

  it('should return no risk badge for LOW, NO_HISTORY or unknown appointments', () => {
    fixture.componentRef.setInput('riskLevels', new Map<number, NoShowRiskLevel>([[1, 'LOW'], [2, 'NO_HISTORY']]));
    fixture.detectChanges();

    expect(component.getRiskBadge(1)).toBeNull();
    expect(component.getRiskBadge(2)).toBeNull();
    expect(component.getRiskBadge(999)).toBeNull();
  });

  it('should return no risk badge when riskLevels input is not set', () => {
    expect(component.getRiskBadge(1)).toBeNull();
  });
});
