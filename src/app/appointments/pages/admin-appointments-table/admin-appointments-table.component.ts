import { Component, computed, effect, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import ServiceAppointments from '../../service/appointments-service.service';
import TableAppointmentComponent from '../../components/table-appointments/table-appointment/table-appointment.component';
import { UiFilterChipsComponent, FilterChipOption } from '../../../shared/components/ui/filter-chips/filter-chips.component';
import { environment } from '../../../../environments/environment';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin-appointments-table',
  imports: [TableAppointmentComponent, UiFilterChipsComponent],
  templateUrl: './admin-appointments-table.component.html',
})
export default class AdminAppointmentsTableComponent {
  appointmentService = inject(ServiceAppointments);

  private limit = environment.limit;

  searchTerm = signal<string>('');
  statusFilter = signal<string>('all');
  page = signal<number>(1);

  statusOptions: FilterChipOption[] = [
    { label: 'Todas', value: 'all' },
    { label: 'Pendientes', value: 'PENDING' },
    { label: 'En atención', value: 'IN_PROGRESS' },
    { label: 'Completadas', value: 'COMPLETED' },
  ];

  filteredAppointments = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();

    return this.appointmentService.appointmentsWebSocket().filter((appointment) => {
      const matchesStatus = status === 'all' || appointment.status === status;
      const fullName = `${appointment.patient?.name ?? ''} ${appointment.patient?.last_name ?? ''}`.toLowerCase();
      const dni = appointment.patient?.dni ?? '';
      const matchesSearch = term === '' || fullName.includes(term) || dni.includes(term);

      return matchesStatus && matchesSearch;
    });
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filteredAppointments().length / this.limit)));

  paginatedAppointments = computed(() => {
    const start = (this.page() - 1) * this.limit;
    return this.filteredAppointments().slice(start, start + this.limit);
  });

  constructor() {
    effect(() => {
      this.searchTerm();
      this.statusFilter();
      this.page.set(1);
    });
  }

  onSearch(term: string) {
    this.searchTerm.set(term);
  }

  nextPage() {
    if (this.page() < this.totalPages()) {
      this.page.set(this.page() + 1);
    }
  }

  previousPage() {
    if (this.page() > 1) {
      this.page.set(this.page() - 1);
    }
  }
}
