import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import InsightsPageComponent from './insights-page.component';
import { InsightsService } from '../../service/insights.service';
import { AnalyticsInsights, NoShowRiskItem } from '../../interfaces/insights.interface';

function buildRiskItem(appointmentId: number, riskLevel: NoShowRiskItem['riskLevel']): NoShowRiskItem {
  return {
    appointmentId,
    scheduledAt: '2026-07-22T10:00:00.000Z',
    specialty: 'Clinician',
    patient: { id: appointmentId, name: 'Paciente', lastName: `N${appointmentId}` },
    doctor: { id: 1, name: 'House' },
    stats: { attended: 3, noShows: 1, noShowRate: riskLevel === 'NO_HISTORY' ? null : 25 },
    riskLevel,
  };
}

const INSIGHTS_FIXTURE: AnalyticsInsights = {
  kpis: {
    total: { current: 10, previous: 5, deltaPct: 100 },
    completedRate: { current: 80, previous: 70, deltaPct: 14.3 },
    cancelledRate: { current: 5, previous: 10, deltaPct: -50 },
    noShowRate: { current: 15, previous: 10, deltaPct: 50 },
    avgLeadTimeDays: { current: 3.5, previous: 4, deltaPct: -12.5 },
  },
  peakHours: [
    { dayOfWeek: 1, hour: 9, count: 4 },
    { dayOfWeek: 0, hour: 18, count: 2 },
    { dayOfWeek: 3, hour: 5, count: 9 },
  ],
  doctorPerformance: [
    {
      doctorId: 1,
      doctorName: 'Gregory House',
      specialty: 'Cardiology',
      scheduled: 8,
      completed: 6,
      noShow: 2,
      cancelled: 0,
      completionRate: 75,
      noShowRate: 25,
    },
  ],
  noShowRisk: [
    buildRiskItem(1, 'LOW'),
    buildRiskItem(2, 'HIGH'),
    buildRiskItem(3, 'MEDIUM'),
    buildRiskItem(4, 'NO_HISTORY'),
  ],
};

describe('InsightsPageComponent', () => {
  let component: InsightsPageComponent;
  let fixture: ComponentFixture<InsightsPageComponent>;
  let insightsServiceSpy: jasmine.SpyObj<InsightsService>;

  async function setup(insightsResult: AnalyticsInsights | HttpErrorResponse) {
    insightsServiceSpy = jasmine.createSpyObj('InsightsService', ['getInsights']);
    if (insightsResult instanceof HttpErrorResponse) {
      insightsServiceSpy.getInsights.and.returnValue(throwError(() => insightsResult));
    } else {
      insightsServiceSpy.getInsights.and.returnValue(of(insightsResult));
    }

    await TestBed.configureTestingModule({
      imports: [InsightsPageComponent],
      providers: [{ provide: InsightsService, useValue: insightsServiceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(InsightsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create and fetch insights with the default 30-day range', async () => {
    await setup(INSIGHTS_FIXTURE);

    expect(component).toBeTruthy();
    expect(insightsServiceSpy.getInsights).toHaveBeenCalledWith(30);
    expect(component.loadingInsights()).toBeFalse();
    expect(component.insights()).toEqual(INSIGHTS_FIXTURE);
  });

  it('should render the five KPI delta cards', async () => {
    await setup(INSIGHTS_FIXTURE);

    expect(fixture.nativeElement.querySelectorAll('app-kpi-delta-card').length).toBe(5);
  });

  it('should map peak hours to heatmap cells (monday-first) and skip out-of-range hours', async () => {
    await setup(INSIGHTS_FIXTURE);

    const cells = component.heatmapCells();
    expect(cells.length).toBe(2);
    expect(cells).toContain({ row: 0, col: 1, value: 4 }); // lunes 9h
    expect(cells).toContain({ row: 6, col: 10, value: 2 }); // domingo 18h
  });

  it('should sort no-show risk by severity and count high-risk items', async () => {
    await setup(INSIGHTS_FIXTURE);

    expect(component.noShowRisk().map((item) => item.riskLevel)).toEqual(['HIGH', 'MEDIUM', 'LOW', 'NO_HISTORY']);
    expect(component.highRiskCount()).toBe(1);
  });

  it('should limit the visible risk list to 8 items', async () => {
    const manyItems = Array.from({ length: 12 }, (_, i) => buildRiskItem(i + 1, 'LOW'));
    await setup({ ...INSIGHTS_FIXTURE, noShowRisk: manyItems });

    expect(component.noShowRisk().length).toBe(8);
  });

  it('should render the doctor performance table', async () => {
    await setup(INSIGHTS_FIXTURE);

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Gregory House');
    expect(text).toContain('Cardiology');
    expect(text).toContain('75%');
    expect(text).toContain('25%');
  });

  it('should build risk stat labels for items with and without history', async () => {
    await setup(INSIGHTS_FIXTURE);

    expect(component.riskStatsLabel(buildRiskItem(1, 'LOW'))).toBe('3 asistencias · 1 ausencias (25%)');
    expect(component.riskStatsLabel(buildRiskItem(4, 'NO_HISTORY'))).toBe('Sin turnos previos registrados');
  });

  it('should resolve risk badge labels and classes', async () => {
    await setup(INSIGHTS_FIXTURE);

    expect(component.riskBadgeLabel('HIGH')).toBe('Riesgo alto');
    expect(component.riskBadgeClass('HIGH')).toContain('bg-error/15');
    expect(component.riskBadgeLabel('NO_HISTORY')).toBe('Sin historial');
    expect(component.riskBadgeClass('NO_HISTORY')).toContain('bg-neutral-soft');
  });

  it('should refetch when the range changes', async () => {
    await setup(INSIGHTS_FIXTURE);

    component.onRangeChange(7);

    expect(component.selectedRange()).toBe(7);
    expect(insightsServiceSpy.getInsights).toHaveBeenCalledWith(7);
  });

  it('should format the appointment date including its day', async () => {
    await setup(INSIGHTS_FIXTURE);

    const iso = '2026-07-22T10:00:00.000Z';
    const expectedDay = String(new Date(iso).getDate());
    expect(component.formatDateTime(iso)).toContain(expectedDay);
  });

  it('should show an error message when the request fails', async () => {
    await setup(new HttpErrorResponse({ status: 500 }));

    expect(component.errorInsights()).toBeTruthy();
    expect(component.loadingInsights()).toBeFalse();
    expect(fixture.nativeElement.textContent).toContain('No se pudo cargar la inteligencia operativa');
  });

  it('should show empty states when there is no data', async () => {
    await setup({
      ...INSIGHTS_FIXTURE,
      peakHours: [],
      doctorPerformance: [],
      noShowRisk: [],
    });

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('No hay turnos próximos para evaluar');
    expect(text).toContain('Sin turnos asignados a doctores en este rango');
  });
});
