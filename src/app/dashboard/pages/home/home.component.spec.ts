import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import HomeComponent from './home.component';
import ServiceAuth from '../../../auth/service/auth.service';
import { ServiceAdminService } from '../../../admin/service/service-admin.service';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;

  const counts = { totalDoctors: 3, totalPatients: 20, totalInterments: 5, totalAppointments: 8 };

  function setup(role: string, adminResponse: any = of(counts)) {
    const serviceAuthMock: any = {
      rolePersonal: () => role,
      getLocalStorage: () => ({ id: 1, full_name: 'User Demo', role }),
    };
    const serviceAdminMock: any = {
      getAllCountResource: () => adminResponse,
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
});
