import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { authGuard } from './not-autheticated-auth.guard';
import ServiceAuth from '../service/auth.service';

describe('authGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
      TestBed.runInInjectionContext(() => authGuard(...guardParameters));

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

  it('should allow access (return true) if user is NOT authenticated', () => {
    authServiceSpy.IsAuthenticated.and.returnValue(false);

    const result = executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);

    expect(result).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('should block access (return false) and redirect to /patients if user IS authenticated', () => {
    authServiceSpy.IsAuthenticated.and.returnValue(true);

    const result = executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/patients']);
    expect(result).toBeFalse();
  });
});
