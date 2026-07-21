import { ApplicationConfig, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './shared/interceptors/auth-request.interceptor';
import { errorInterceptor } from './shared/interceptors/error.interceptor';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { catchError, firstValueFrom, of } from 'rxjs';
import ServiceAuth from './auth/service/auth.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // errorInterceptor antes que authInterceptor: así el 401 lo ve primero authInterceptor (que
    // intenta refrescar y reintentar) y sólo si el refresh falla el error termina burbujeando al toast.
    provideHttpClient(withInterceptors([errorInterceptor, authInterceptor])),
    {
      provide: LocationStrategy,
      useClass: HashLocationStrategy
    },
    // Evita el "flash" de pantalla de login al recargar con un access token vencido pero con
    // sesión todavía viva del lado del servidor (cookie de refresh httpOnly).
    provideAppInitializer(() => {
      const auth = inject(ServiceAuth);
      if (!auth.getTokenJwt() || !auth.isAccessTokenExpired()) return Promise.resolve();

      return firstValueFrom(auth.refresh().pipe(catchError(() => of(null))));
    }),
  ]
};
