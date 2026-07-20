import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import ServiceAuth from '../service/auth.service';

// Only authenticated ADMINs can create staff accounts (backend POST /auth requires an admin JWT).
export const adminGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const router = inject(Router);
  const authService = inject(ServiceAuth);

  if (!authService.IsAuthenticated()) {
    router.navigate(['/auth']);
    return false;
  }

  if (authService.rolePersonal() !== 'ADMIN') {
    router.navigate(['/patients']);
    return false;
  }

  return true;
};
