import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import HomeComponent from './home.component';
import ServiceAuth from '../../../auth/service/auth.service';
import { ServiceAdminService } from '../../../admin/service/service-admin.service';
import { AnalyticsOverview } from '../../interfaces/analytics.interface';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;

  const counts = { totalDoctors: 3, totalPatients: 20, totalInterments: 5, totalAppointments: 8 };

  const analytics: AnalyticsOverview = {
    appointmentsByStatus: [{ status: 'COMPLETED', count: 5 }],
    appointmentsBySpecialty: [{ specialty: 'Cardiology', count: 3 }],
    appointmentsTimeSeries: [{ date: '2026-07-19', count: 2 }],
    intermentOccupancy: [{ status: 'IN_PROGRESS', count: 1 }],
    topDiagnoses: [{ description: 'Flu', count: 4 }],
    admissionsVsDischarges: [{ date: '2026-07-19', admissions: 1, discharges: 0 }],
  };

  let getAnalyticsOverviewSpy: jasmine.Spy;

  function setup(role: string, adminResponse: any = of(counts), analyticsResponse: any = of(analytics)) {
    const serviceAuthMock: any = {
      rolePersonal: () => role,
      getLocalStorage: () => ({ id: 1, full_name: 'User Demo', role }),
    };
    getAnalyticsOverviewSpy = jasmine.createSpy('getAnalyticsOverview').and.returnValue(analyticsResponse);
    const serviceAdminMock: any = {
      getAllCountResource: () => adminResponse,
      getAnalyticsOverview: getAnalyticsOverviewSpy,
    };

    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: ServiceAuth, useValue: serviceAuthMock },
        { provide: ServiceAdminService, useValue: serviceAdminMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    setup('DOCTOR');
    expect(component).toBeTruthy();
  });

  it('should load and render resource counts', () => {
    setup('ADMIN');
    const el: HTMLElement = fixture.nativeElement;
    expect(component.counts()).toEqual(counts);
    expect(el.textContent).toContain('20');
  });

  it('should include the admin quick link only for ADMIN role', () => {
    setup('ADMIN');
    expect(component.quickLinks().some((l) => l.label === 'Administración')).toBe(true);
  });

  it('should not include the admin quick link for DOCTOR role', () => {
    setup('DOCTOR');
    expect(component.quickLinks().some((l) => l.label === 'Administración')).toBe(false);
  });

  it('should set errorCounts when the request fails', () => {
    setup('DOCTOR', throwError(() => new HttpErrorResponse({ status: 500 })));
    expect(component.errorCounts()).toBeTruthy();
    expect(component.loadingCounts()).toBe(false);
  });

  it('should greet the user with their full name', () => {
    setup('ADMIN');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('User Demo');
  });

  it('should load analytics for the default range and map chart data', () => {
    setup('ADMIN');
    expect(getAnalyticsOverviewSpy).toHaveBeenCalledWith(14);
    expect(component.loadingAnalytics()).toBe(false);
    expect(component.appointmentsByStatusData()).toEqual([
      { label: 'Completado', value: 5, color: 'var(--color-success)' },
    ]);
    expect(component.intermentOccupancyData()).toEqual([
      { label: 'En curso', value: 1, color: 'var(--color-warning)' },
    ]);
    expect(component.appointmentsBySpecialtyData()[0].label).toBe('Cardiology');
    expect(component.topDiagnosesData()[0].label).toBe('Flu');
    expect(component.appointmentsTimeSeriesSeries()[0].points).toEqual([2]);
    expect(component.admissionsVsDischargesSeries()).toEqual([
      { label: 'Ingresos', color: 'var(--color-series-1)', points: [1] },
      { label: 'Altas', color: 'var(--color-series-3)', points: [0] },
    ]);
  });

  it('should refetch analytics when the date range changes', () => {
    setup('ADMIN');
    getAnalyticsOverviewSpy.calls.reset();

    component.onRangeChange(30);

    expect(component.selectedRange()).toBe(30);
    expect(getAnalyticsOverviewSpy).toHaveBeenCalledWith(30);
  });

  it('should set errorAnalytics when the analytics request fails', () => {
    setup('ADMIN', of(counts), throwError(() => new HttpErrorResponse({ status: 500 })));
    expect(component.errorAnalytics()).toBeTruthy();
    expect(component.loadingAnalytics()).toBe(false);
  });
});
