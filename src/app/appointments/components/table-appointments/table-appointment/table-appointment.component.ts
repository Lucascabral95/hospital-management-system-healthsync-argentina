import { Component, inject, input } from '@angular/core';
import { GetAppointmentsDto } from '../../../interfaces/get-appointments.interface';
import { DatePipe } from '@angular/common';
import ServiceAppointments from '../../../service/appointments-service.service';
import TextUtils from '../../../../shared/utils/text-utils';
import { UiAvatarComponent } from '../../../../shared/components/ui/avatar/avatar.component';
import { UiStatusBadgeComponent, BadgeStatus } from '../../../../shared/components/ui/status-badge/status-badge.component';

const STATUS_MAP: Record<string, { badge: BadgeStatus; label: string }> = {
  PENDING: { badge: 'pending', label: 'Pendiente' },
  IN_PROGRESS: { badge: 'in-progress', label: 'En progreso' },
  COMPLETED: { badge: 'completed', label: 'Completado' },
};

@Component({
  selector: 'app-table-appointment',
  imports: [DatePipe, UiAvatarComponent, UiStatusBadgeComponent],
  templateUrl: './table-appointment.component.html',
})
export default class TableAppointmentComponent {
  appointmentService = inject(ServiceAppointments)
  appointments = input<GetAppointmentsDto[]>()

  getInitials = TextUtils.getInitials;

  getBadgeStatus(status: string): BadgeStatus {
    return STATUS_MAP[status]?.badge ?? 'neutral';
  }

  getBadgeLabel(status: string): string {
    return STATUS_MAP[status]?.label ?? status;
  }

  onUpdateStatusCompleted(id: number) {
    this.appointmentService.updateStatusCompleted(id)
  }

  onUpdateStatusInProgress(id: number) {
    this.appointmentService.updateStatusInProgress(id)
  }
}
