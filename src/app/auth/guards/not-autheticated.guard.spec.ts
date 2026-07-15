import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { IsAdmissionGuard } from './not-autheticated.guard';
import ServiceAuth from '../service/auth.service';

describe('IsAdmissionGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
      TestBed.runInInjectionContext(() => IsAdmissionGuard(...guardParameters));

  let routerSpy: jasmine.SpyObj<Router>;
  let authServiceSpy: jasmine.SpyObj<ServiceAuth>;

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    authServiceSpy = jasmine.createSpyObj('ServiceAuth', ['IsAuthenticated']);

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: ServiceAuth, useValue: authServiceSpy }
      ]
    });
  });

  it('should allow access if user is authenticated', () => {
    authServiceSpy.IsAuthenticated.and.returnValue(true);

    const result = executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);

    expect(result).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('should navigate to /auth if user is NOT authenticated', () => {
    authServiceSpy.IsAuthenticated.and.returnValue(false);

    const result = executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth']);
    expect(result).toBeTrue();
  });
});
