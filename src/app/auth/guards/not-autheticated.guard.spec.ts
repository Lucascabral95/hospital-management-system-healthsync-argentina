import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { IsAdmissionGuard } from './not-autheticated.guard';
import ServiceAuth from '../service/auth.service';

describe('IsAdmissionGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
      TestBed.runInInjectionContext(() => IsAdmissionGuard(...guardParameters));

  let routerSpy: jasmine.SpyObj<Router>;
  let authServiceSpy: jasmine.SpyObj<ServiceAuth>;

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    authServiceSpy = jasmine.createSpyObj('ServiceAuth', ['ensureSession']);

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: ServiceAuth, useValue: authServiceSpy }
      ]
    });
  });

  it('should allow access if there is a session', async () => {
    authServiceSpy.ensureSession.and.returnValue(of(true));

    const result = await firstValueFrom(executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot) as any);

    expect(result).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('should navigate to /auth and block access if there is no session', async () => {
    authServiceSpy.ensureSession.and.returnValue(of(false));

    const result = await firstValueFrom(executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot) as any);

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth']);
    expect(result).toBeFalse();
  });
});
