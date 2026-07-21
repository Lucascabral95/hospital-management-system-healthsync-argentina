import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import { map } from 'rxjs';
import ServiceAuth from '../service/auth.service';

export const IsAdmissionGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const router = inject(Router);
  const authService = inject(ServiceAuth);

  return authService.ensureSession().pipe(
    map((hasSession) => {
      if (!hasSession) {
        router.navigate(['/auth']);
        return false;
      }

      return true;
    }),
  );
};
