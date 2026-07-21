import { Component, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { GetAppointmentsDto } from '../../../interfaces/get-appointments.interface';
import { DatePipe } from '@angular/common';
import ServiceAppointments from '../../../service/appointments-service.service';
import TextUtils from '../../../../shared/utils/text-utils';
import { UiAvatarComponent } from '../../../../shared/components/ui/avatar/avatar.component';
import { UiStatusBadgeComponent, BadgeStatus } from '../../../../shared/components/ui/status-badge/status-badge.component';
import { NoShowRiskLevel } from '../../../../insights/interfaces/insights.interface';

const STATUS_MAP: Record<string, { badge: BadgeStatus; label: string }> = {
  SCHEDULED: { badge: 'pending', label: 'Agendado' },
  PENDING: { badge: 'pending', label: 'Pendiente' },
  IN_PROGRESS: { badge: 'in-progress', label: 'En progreso' },
  COMPLETED: { badge: 'completed', label: 'Completado' },
  CANCELLED: { badge: 'danger', label: 'Cancelado' },
  NO_SHOW: { badge: 'danger', label: 'Ausente' },
};

const RISK_BADGE: Partial<Record<NoShowRiskLevel, { label: string; class: string }>> = {
  HIGH: { label: 'Riesgo alto', class: 'bg-error/15 text-error' },
  MEDIUM: { label: 'Riesgo medio', class: 'bg-warning/15 text-warning' },
};

const FINAL_STATUSES = ['COMPLETED', 'CANCELLED', 'NO_SHOW'];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-table-appointment',
  imports: [DatePipe, UiAvatarComponent, UiStatusBadgeComponent],
  templateUrl: './table-appointment.component.html',
})
export default class TableAppointmentComponent {
  appointmentService = inject(ServiceAppointments)
  appointments = input<GetAppointmentsDto[]>()
  riskLevels = input<Map<number, NoShowRiskLevel>>()

  getInitials = TextUtils.getInitials;

  getBadgeStatus(status: string): BadgeStatus {
    return STATUS_MAP[status]?.badge ?? 'neutral';
  }

  getBadgeLabel(status: string): string {
    return STATUS_MAP[status]?.label ?? status;
  }

  getRiskBadge(appointmentId: number): { label: string; class: string } | null {
    const level = this.riskLevels()?.get(appointmentId);
    if (!level) return null;
    return RISK_BADGE[level] ?? null;
  }

  onUpdateStatusCompleted(id: number) {
    this.appointmentService.updateStatusCompleted(id)
  }

  onUpdateStatusInProgress(id: number) {
    this.appointmentService.updateStatusInProgress(id)
  }

  onCancel(id: number) {
    this.appointmentService.cancelAppointment(id)
  }

  isFinalStatus(status: string): boolean {
    return FINAL_STATUSES.includes(status);
  }
}
