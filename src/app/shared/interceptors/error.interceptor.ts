import { inject } from '@angular/core';
import { HttpContextToken, HttpErrorResponse, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

const DEFAULT_ERROR_MESSAGE = 'Ocurrió un error inesperado. Intentá nuevamente.';

// Set to true on requests whose caller already renders its own inline error UI,
// to avoid stacking a duplicate global toast on top of it (e.g. login/register forms).
export const SKIP_ERROR_NOTIFICATION = new HttpContextToken<boolean>(() => false);

export function errorInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (req.context.get(SKIP_ERROR_NOTIFICATION)) {
        return throwError(() => error);
      }

      const backendMessage = error.error?.message;
      const message = Array.isArray(backendMessage)
        ? backendMessage.join(', ')
        : backendMessage ?? DEFAULT_ERROR_MESSAGE;

      notificationService.error(message);

      return throwError(() => error);
    }),
  );
}
