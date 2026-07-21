import { Component, computed, effect, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import ServiceAppointments from '../../service/appointments-service.service';
import { HttpErrorResponse } from '@angular/common/http';
import TableAppointmentComponent from "../../components/table-appointments/table-appointment/table-appointment.component";
import ErrorRequestComponentComponent from "../../../shared/components/errors/error-request-component/error-request-component.component";
import { CreateAppointmentComponentComponent } from "../../components/create-appointment-component/create-appointment-component/create-appointment-component.component";
import { UiStatCardComponent } from '../../../shared/components/ui/stat-card/stat-card.component';
import { UiCardComponent } from '../../../shared/components/ui/card/card.component';
import { InsightsService } from '../../../insights/service/insights.service';
import { NoShowRiskLevel } from '../../../insights/interfaces/insights.interface';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-app-appointments',
  imports: [
    TableAppointmentComponent,
    ErrorRequestComponentComponent,
    CreateAppointmentComponentComponent,
    UiStatCardComponent,
    UiCardComponent,
  ],
  templateUrl: './app-appointments.component.html',
})
export default class AppAppointmentsComponent {
  appointmentService = inject(ServiceAppointments);
  private insightsService = inject(InsightsService);
  loading = signal<boolean>(false)
  errors = signal<HttpErrorResponse | null>(null)

  riskLevels = signal<Map<number, NoShowRiskLevel>>(new Map())

  isOpenModalCreateAppointment = signal<boolean>(false)

  appointmentsPending = computed(() => {
    return this.appointmentService.appointmentsWebSocket().filter(appo => appo.status === 'PENDING')
  })

  appointmentsInProgress = computed(() => {
    return this.appointmentService.appointmentsWebSocket().filter(appo => appo.status === 'IN_PROGRESS')
  })

  appointmentsCompleted = computed(() => {
    return this.appointmentService.appointmentsWebSocket().filter(appo => appo.status === 'COMPLETED')
  })

  constructor() {
    effect(() => {
      const appointments = this.appointmentService.appointmentsWebSocket();

      if (appointments.length === 0) {
        this.loading.set(true);
        this.errors.set(null);
      } else {
        this.loading.set(false);
        this.errors.set(null);
      }
    });

    this.insightsService.getNoShowRisk().subscribe({
      next: (items) => {
        this.riskLevels.set(new Map(items.map((item) => [item.appointmentId, item.riskLevel])));
      },
      error: () => {
        this.riskLevels.set(new Map());
      },
    });
  }
}
