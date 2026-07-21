import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { InsightsService } from './insights.service';
import { AnalyticsInsights, NoShowRiskItem } from '../interfaces/insights.interface';

describe('InsightsService', () => {
  let service: InsightsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [InsightsService],
    });
    service = TestBed.inject(InsightsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch insights and use cache on subsequent calls for the same range', () => {
    const mockResponse: AnalyticsInsights = {
      kpis: {
        total: { current: 10, previous: 5, deltaPct: 100 },
        completedRate: { current: 80, previous: 70, deltaPct: 14.3 },
        cancelledRate: { current: 5, previous: 10, deltaPct: -50 },
        noShowRate: { current: 15, previous: 10, deltaPct: 50 },
        avgLeadTimeDays: { current: 3.5, previous: 4, deltaPct: -12.5 },
      },
      peakHours: [],
      doctorPerformance: [],
      noShowRisk: [],
    };

    let first: AnalyticsInsights | undefined;
    service.getInsights(30).subscribe((res) => (first = res));

    const req = httpMock.expectOne((r) => r.url.endsWith('/analytics/insights'));
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('days')).toBe('30');
    req.flush(mockResponse);
    expect(first).toEqual(mockResponse);

    let second: AnalyticsInsights | undefined;
    service.getInsights(30).subscribe((res) => (second = res));
    expect(second).toEqual(mockResponse);

    httpMock.expectNone((r) => r.url.endsWith('/analytics/insights'));
  });

  it('should issue a new request when the insights range changes', () => {
    service.getInsights(7).subscribe();
    httpMock.expectOne((r) => r.url.endsWith('/analytics/insights') && r.params.get('days') === '7').flush({});

    service.getInsights(30).subscribe();
    httpMock.expectOne((r) => r.url.endsWith('/analytics/insights') && r.params.get('days') === '30').flush({});
  });

  it('should fetch no-show risk and use cache on subsequent calls', () => {
    const mockResponse: NoShowRiskItem[] = [
      {
        appointmentId: 1,
        scheduledAt: '2026-07-22T10:00:00.000Z',
        specialty: 'Clinician',
        patient: { id: 7, name: 'Ana', lastName: 'Gomez' },
        doctor: null,
        stats: { attended: 1, noShows: 2, noShowRate: 66.7 },
        riskLevel: 'HIGH',
      },
    ];

    let first: NoShowRiskItem[] | undefined;
    service.getNoShowRisk().subscribe((res) => (first = res));

    const req = httpMock.expectOne((r) => r.url.endsWith('/analytics/no-show-risk'));
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
    expect(first).toEqual(mockResponse);

    let second: NoShowRiskItem[] | undefined;
    service.getNoShowRisk().subscribe((res) => (second = res));
    expect(second).toEqual(mockResponse);

    httpMock.expectNone((r) => r.url.endsWith('/analytics/no-show-risk'));
  });
});
