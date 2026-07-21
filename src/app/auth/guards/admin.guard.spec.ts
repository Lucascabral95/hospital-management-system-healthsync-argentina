import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { adminGuard } from './admin.guard';
import ServiceAuth from '../service/auth.service';

describe('adminGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
      TestBed.runInInjectionContext(() => adminGuard(...guardParameters));

  let routerSpy: jasmine.SpyObj<Router>;
  let authServiceSpy: jasmine.SpyObj<ServiceAuth>;

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    authServiceSpy = jasmine.createSpyObj('ServiceAuth', ['ensureSession', 'rolePersonal']);

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: ServiceAuth, useValue: authServiceSpy }
      ]
    });
  });

  it('should block anonymous users and redirect to /auth', async () => {
    authServiceSpy.ensureSession.and.returnValue(of(false));

    const result = await firstValueFrom(executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot) as any);

    expect(result).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth']);
  });

  it('should block authenticated non-admin users and redirect to /patients', async () => {
    authServiceSpy.ensureSession.and.returnValue(of(true));
    authServiceSpy.rolePersonal.and.returnValue('DOCTOR');

    const result = await firstValueFrom(executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot) as any);

    expect(result).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/patients']);
  });

  it('should allow access to authenticated admins', async () => {
    authServiceSpy.ensureSession.and.returnValue(of(true));
    authServiceSpy.rolePersonal.and.returnValue('ADMIN');

    const result = await firstValueFrom(executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot) as any);

    expect(result).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });
});
