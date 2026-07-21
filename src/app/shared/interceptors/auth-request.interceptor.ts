import { inject } from '@angular/core';
import { HttpContextToken, HttpErrorResponse, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { catchError, switchMap, throwError } from 'rxjs';
import AuthService from '../../auth/service/auth.service';
import { TokenRefreshService } from '../services/token-refresh.service';

// Marca requests que no deben disparar el flujo de refresh-on-401 (login, refresh y logout mismos),
// para no entrar en loop cuando esas llamadas fallan con 401.
export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  const authService = inject(AuthService);
  const tokenRefresh = inject(TokenRefreshService);

  const token = authService.getTokenJwt();
  const authorizedReq = token ? req.clone({ headers: req.headers.set('Authorization', `Bearer ${token}`) }) : req;

  return next(authorizedReq).pipe(
    catchError((error: unknown) => {
      const isSkipped = req.context.get(SKIP_AUTH);
      if (error instanceof HttpErrorResponse && error.status === 401 && !isSkipped) {
        return tokenRefresh.run().pipe(
          switchMap((newToken) => {
            const retriedReq = req.clone({ headers: req.headers.set('Authorization', `Bearer ${newToken}`) });
            return next(retriedReq);
          }),
        );
      }

      return throwError(() => error);
    }),
  );
}
