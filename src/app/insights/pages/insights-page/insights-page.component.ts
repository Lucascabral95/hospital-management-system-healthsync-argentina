import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { InsightsService } from '../../service/insights.service';
import {
  AnalyticsInsights,
  DoctorPerformanceRow,
  NoShowRiskItem,
  NoShowRiskLevel,
} from '../../interfaces/insights.interface';
import { UiCardComponent } from '../../../shared/components/ui/card/card.component';
import { UiHeatmapChartComponent, HeatmapCell } from '../../../shared/components/charts/heatmap-chart/heatmap-chart.component';
import { KpiDeltaCardComponent } from '../../components/kpi-delta-card/kpi-delta-card.component';

interface DateRangeOption {
  label: string;
  value: number;
}

const DATE_RANGE_OPTIONS: DateRangeOption[] = [
  { label: '7 días', value: 7 },
  { label: '14 días', value: 14 },
  { label: '30 días', value: 30 },
  { label: '90 días', value: 90 },
];

/** DOW de la API (0 = domingo) → fila del heatmap (0 = lunes). */
const DAY_ROW_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const HEATMAP_START_HOUR = 8;
const HEATMAP_END_HOUR = 19;

const RISK_SEVERITY_ORDER: Record<NoShowRiskLevel, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
  NO_HISTORY: 3,
};

const RISK_BADGE: Record<NoShowRiskLevel, { label: string; class: string }> = {
  HIGH: { label: 'Riesgo alto', class: 'bg-error/15 text-error' },
  MEDIUM: { label: 'Riesgo medio', class: 'bg-warning/15 text-warning' },
  LOW: { label: 'Riesgo bajo', class: 'bg-success/15 text-success' },
  NO_HISTORY: { label: 'Sin historial', class: 'bg-neutral-soft text-muted' },
};

const MAX_RISK_ITEMS = 8;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-insights-page',
  imports: [UiCardComponent, UiHeatmapChartComponent, KpiDeltaCardComponent],
  templateUrl: './insights-page.component.html',
})
export default class InsightsPageComponent {
  private insightsService = inject(InsightsService);

  dateRangeOptions = DATE_RANGE_OPTIONS;
  selectedRange = signal<number>(30);
  insights = signal<AnalyticsInsights | null>(null);
  loadingInsights = signal<boolean>(true);
  errorInsights = signal<HttpErrorResponse | null>(null);

  heatmapRowLabels = DAY_ROW_LABELS;
  heatmapColLabels = Array.from(
    { length: HEATMAP_END_HOUR - HEATMAP_START_HOUR + 1 },
    (_, i) => `${HEATMAP_START_HOUR + i}h`,
  );

  heatmapCells = computed<HeatmapCell[]>(() => {
    const points = this.insights()?.peakHours ?? [];
    const cells: HeatmapCell[] = [];

    for (const point of points) {
      const col = point.hour - HEATMAP_START_HOUR;
      if (col < 0 || col >= this.heatmapColLabels.length) continue;
      cells.push({
        row: point.dayOfWeek === 0 ? 6 : point.dayOfWeek - 1,
        col,
        value: point.count,
      });
    }

    return cells;
  });

  doctorPerformance = computed<DoctorPerformanceRow[]>(() => this.insights()?.doctorPerformance ?? []);

  noShowRisk = computed<NoShowRiskItem[]>(() =>
    (this.insights()?.noShowRisk ?? [])
      .slice()
      .sort((a, b) => RISK_SEVERITY_ORDER[a.riskLevel] - RISK_SEVERITY_ORDER[b.riskLevel])
      .slice(0, MAX_RISK_ITEMS),
  );

  highRiskCount = computed<number>(
    () => (this.insights()?.noShowRisk ?? []).filter((item) => item.riskLevel === 'HIGH').length,
  );

  constructor() {
    this.fetchInsights(this.selectedRange());
  }

  onRangeChange(days: number): void {
    this.selectedRange.set(days);
    this.fetchInsights(days);
  }

  riskBadgeClass(level: NoShowRiskLevel): string {
    return RISK_BADGE[level]?.class ?? 'bg-neutral-soft text-muted';
  }

  riskBadgeLabel(level: NoShowRiskLevel): string {
    return RISK_BADGE[level]?.label ?? level;
  }

  riskStatsLabel(item: NoShowRiskItem): string {
    const { attended, noShows, noShowRate } = item.stats;
    if (noShowRate === null) return 'Sin turnos previos registrados';
    return `${attended} asistencias · ${noShows} ausencias (${noShowRate}%)`;
  }

  formatDateTime(iso: string): string {
    return new Date(iso).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private fetchInsights(days: number): void {
    this.loadingInsights.set(true);
    this.errorInsights.set(null);
    this.insightsService.getInsights(days).subscribe({
      next: (res) => {
        this.insights.set(res);
        this.loadingInsights.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorInsights.set(err);
        this.loadingInsights.set(false);
      },
    });
  }
}
