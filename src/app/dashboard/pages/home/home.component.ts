import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import ServiceAuth from '../../../auth/service/auth.service';
import { ServiceAdminService } from '../../../admin/service/service-admin.service';
import { AllResourceCount } from '../../../admin/interfaces/all-resources-count.interface';
import { UiStatCardComponent } from '../../../shared/components/ui/stat-card/stat-card.component';
import { UiCardComponent } from '../../../shared/components/ui/card/card.component';
import { UiDonutChartComponent, DonutSegment } from '../../../shared/components/charts/donut-chart/donut-chart.component';
import { UiBarChartComponent, BarDatum } from '../../../shared/components/charts/bar-chart/bar-chart.component';
import { UiLineChartComponent, LineSeries } from '../../../shared/components/charts/line-chart/line-chart.component';
import { AnalyticsOverview } from '../../interfaces/analytics.interface';

interface QuickLink {
  icon: string;
  label: string;
  route: string;
}

interface DateRangeOption {
  label: string;
  value: number;
}

const APPOINTMENT_STATUS_LABEL: Record<string, string> = {
  SCHEDULED: 'Agendado',
  PENDING: 'Pendiente',
  IN_PROGRESS: 'En progreso',
  COMPLETED: 'Completado',
  CANCELLED: 'Cancelado',
  NO_SHOW: 'Ausente',
};

const APPOINTMENT_STATUS_COLOR: Record<string, string> = {
  SCHEDULED: 'var(--color-neutral)',
  PENDING: 'var(--color-neutral)',
  IN_PROGRESS: 'var(--color-warning)',
  COMPLETED: 'var(--color-success)',
  CANCELLED: 'var(--color-error)',
  NO_SHOW: 'var(--color-error)',
};

const INTERMENT_STATUS_LABEL: Record<string, string> = {
  PENDING: 'En espera',
  IN_PROGRESS: 'En curso',
  COMPLETED: 'Finalizado',
};

const INTERMENT_STATUS_COLOR: Record<string, string> = {
  PENDING: 'var(--color-neutral)',
  IN_PROGRESS: 'var(--color-warning)',
  COMPLETED: 'var(--color-success)',
};

const SERIES_PALETTE = [
  'var(--color-series-1)',
  'var(--color-series-2)',
  'var(--color-series-3)',
  'var(--color-series-4)',
  'var(--color-series-5)',
  'var(--color-series-6)',
];

const DATE_RANGE_OPTIONS: DateRangeOption[] = [
  { label: '7 días', value: 7 },
  { label: '14 días', value: 14 },
  { label: '30 días', value: 30 },
  { label: '90 días', value: 90 },
];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-home',
  imports: [
    RouterLink,
    UiStatCardComponent,
    UiCardComponent,
    UiDonutChartComponent,
    UiBarChartComponent,
    UiLineChartComponent,
  ],
  templateUrl: './home.component.html',
})
export default class HomeComponent {
  private authService = inject(ServiceAuth);
  private serviceAdmin = inject(ServiceAdminService);

  role = signal<string | null | undefined>(this.authService.rolePersonal());
  fullName = signal<string | undefined>(this.authService.getLocalStorage()?.full_name);

  counts = signal<AllResourceCount | null>(null);
  loadingCounts = signal<boolean>(true);
  errorCounts = signal<HttpErrorResponse | null>(null);

  dateRangeOptions = DATE_RANGE_OPTIONS;
  selectedRange = signal<number>(14);
  analytics = signal<AnalyticsOverview | null>(null);
  loadingAnalytics = signal<boolean>(true);
  errorAnalytics = signal<HttpErrorResponse | null>(null);

  isAdmin = computed(() => this.role() === 'ADMIN');

  quickLinks = computed<QuickLink[]>(() => {
    const links: QuickLink[] = [];

    if (this.isAdmin()) {
      links.push({ icon: 'fa-solid fa-user-tie', label: 'Administración', route: '/admin' });
    }

    links.push(
      { icon: 'fa-solid fa-user-injured', label: 'Pacientes', route: '/patients' },
      { icon: 'fas fa-bed', label: 'Internaciones', route: '/interments' },
      { icon: 'fa-solid fa-calendar-check', label: 'Citas médicas', route: '/appointments' },
      { icon: 'fa-solid fa-user', label: 'Mi perfil', route: '/doctors/detail' },
    );

    return links;
  });

  appointmentsByStatusData = computed<DonutSegment[]>(() =>
    (this.analytics()?.appointmentsByStatus ?? []).map((item) => ({
      label: APPOINTMENT_STATUS_LABEL[item.status] ?? item.status,
      value: item.count,
      color: APPOINTMENT_STATUS_COLOR[item.status] ?? 'var(--color-neutral)',
    })),
  );

  intermentOccupancyData = computed<DonutSegment[]>(() =>
    (this.analytics()?.intermentOccupancy ?? []).map((item) => ({
      label: INTERMENT_STATUS_LABEL[item.status] ?? item.status,
      value: item.count,
      color: INTERMENT_STATUS_COLOR[item.status] ?? 'var(--color-neutral)',
    })),
  );

  appointmentsBySpecialtyData = computed<BarDatum[]>(() =>
    (this.analytics()?.appointmentsBySpecialty ?? [])
      .slice()
      .sort((a, b) => b.count - a.count)
      .map((item, i) => ({
        label: item.specialty,
        value: item.count,
        color: SERIES_PALETTE[i % SERIES_PALETTE.length],
      })),
  );

  topDiagnosesData = computed<BarDatum[]>(() =>
    (this.analytics()?.topDiagnoses ?? []).map((item, i) => ({
      label: item.description,
      value: item.count,
      color: SERIES_PALETTE[i % SERIES_PALETTE.length],
    })),
  );

  appointmentsTimeSeriesCategories = computed<string[]>(() =>
    (this.analytics()?.appointmentsTimeSeries ?? []).map((point) => this.formatShortDate(point.date)),
  );

  appointmentsTimeSeriesSeries = computed<LineSeries[]>(() => [
    {
      label: 'Turnos',
      color: 'var(--color-primary)',
      points: (this.analytics()?.appointmentsTimeSeries ?? []).map((point) => point.count),
      fillArea: true,
    },
  ]);

  admissionsVsDischargesCategories = computed<string[]>(() =>
    (this.analytics()?.admissionsVsDischarges ?? []).map((point) => this.formatShortDate(point.date)),
  );

  admissionsVsDischargesSeries = computed<LineSeries[]>(() => {
    const points = this.analytics()?.admissionsVsDischarges ?? [];
    return [
      { label: 'Ingresos', color: 'var(--color-series-1)', points: points.map((p) => p.admissions) },
      { label: 'Altas', color: 'var(--color-series-3)', points: points.map((p) => p.discharges) },
    ];
  });

  constructor() {
    this.serviceAdmin.getAllCountResource().subscribe({
      next: (res) => {
        this.counts.set(res);
        this.loadingCounts.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorCounts.set(err);
        this.loadingCounts.set(false);
      },
    });

    this.fetchAnalytics(this.selectedRange());
  }

  onRangeChange(days: number): void {
    this.selectedRange.set(days);
    this.fetchAnalytics(days);
  }

  private fetchAnalytics(days: number): void {
    this.loadingAnalytics.set(true);
    this.errorAnalytics.set(null);
    this.serviceAdmin.getAnalyticsOverview(days).subscribe({
      next: (res) => {
        this.analytics.set(res);
        this.loadingAnalytics.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorAnalytics.set(err);
        this.loadingAnalytics.set(false);
      },
    });
  }

  private formatShortDate(iso: string): string {
    const date = new Date(`${iso}T00:00:00`);
    return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
  }
}
