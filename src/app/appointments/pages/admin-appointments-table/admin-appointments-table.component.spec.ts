import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import AdminAppointmentsTableComponent from './admin-appointments-table.component';
import ServiceAppointments from '../../service/appointments-service.service';
import { GetAppointmentsDto } from '../../interfaces/get-appointments.interface';

function makeAppointment(id: number, overrides: Partial<GetAppointmentsDto> = {}): GetAppointmentsDto {
  return {
    id,
    patientsId: id,
    specialty: 'Clinician',
    status: 'PENDING',
    scheduledAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    patient: {
      id,
      name: `Nombre${id}`,
      last_name: `Apellido${id}`,
      dni: `${10000000 + id}`,
      date_born: new Date(),
      gender: 'M',
      phone: '123',
      email: 'a@a.com',
      country: 'AR',
      createdAt: new Date(),
    },
    ...overrides,
  };
}

describe('AdminAppointmentsTableComponent', () => {
  let component: AdminAppointmentsTableComponent;
  let fixture: ComponentFixture<AdminAppointmentsTableComponent>;

  function setup(appointments: GetAppointmentsDto[]) {
    const serviceAppointmentsMock: any = {
      appointmentsWebSocket: signal(appointments),
      updateStatusCompleted: jasmine.createSpy('updateStatusCompleted'),
      updateStatusInProgress: jasmine.createSpy('updateStatusInProgress'),
    };

    TestBed.configureTestingModule({
      imports: [AdminAppointmentsTableComponent],
      providers: [{ provide: ServiceAppointments, useValue: serviceAppointmentsMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAppointmentsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    setup([makeAppointment(1)]);
    expect(component).toBeTruthy();
  });

  it('should filter appointments by status', () => {
    setup([
      makeAppointment(1, { status: 'PENDING' }),
      makeAppointment(2, { status: 'COMPLETED' }),
    ]);
    component.statusFilter.set('COMPLETED');
    expect(component.filteredAppointments().length).toBe(1);
    expect(component.filteredAppointments()[0].id).toBe(2);
  });

  it('should filter appointments by patient name or dni', () => {
    setup([makeAppointment(1), makeAppointment(2)]);
    component.onSearch('Nombre1');
    expect(component.filteredAppointments().length).toBe(1);
    expect(component.filteredAppointments()[0].id).toBe(1);
  });

  it('should reset to page 1 when the search term changes', () => {
    const many = Array.from({ length: 15 }, (_, i) => makeAppointment(i + 1));
    setup(many);
    component.nextPage();
    fixture.detectChanges();
    expect(component.page()).toBe(2);
    component.onSearch('Nombre1');
    fixture.detectChanges();
    expect(component.page()).toBe(1);
  });

  it('should paginate results using the configured page limit', () => {
    const many = Array.from({ length: 15 }, (_, i) => makeAppointment(i + 1));
    setup(many);
    expect(component.paginatedAppointments().length).toBe(10);
    expect(component.totalPages()).toBe(2);
    component.nextPage();
    expect(component.paginatedAppointments().length).toBe(5);
  });

  it('should not go beyond the last page', () => {
    setup([makeAppointment(1)]);
    component.nextPage();
    expect(component.page()).toBe(1);
  });

  it('should not go below the first page', () => {
    setup([makeAppointment(1)]);
    component.previousPage();
    expect(component.page()).toBe(1);
  });

  it('should render an empty state when there are no matching appointments', () => {
    setup([]);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('No se encontraron citas');
  });
});
