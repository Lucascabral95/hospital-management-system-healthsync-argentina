import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, shareReplay, tap, throwError } from 'rxjs';
import ServiceAuth from '../../auth/service/auth.service';

// Single-flight: si ya hay un refresh en vuelo, los llamadores concurrentes se enganchan al mismo
// Observable en vez de disparar N requests de /auth/refresh en paralelo (que rotaría el refresh
// token N veces y dejaría a todos menos uno con una cookie ya revocada).
@Injectable({ providedIn: 'root' })
export class TokenRefreshService {
  private readonly auth = inject(ServiceAuth);
  private readonly router = inject(Router);

  private inFlight$: Observable<string> | null = null;

  run(): Observable<string> {
    if (!this.inFlight$) {
      this.inFlight$ = this.auth.refresh().pipe(
        tap(() => {
          this.inFlight$ = null;
        }),
        catchError((error) => {
          this.inFlight$ = null;
          this.auth.clearSession();
          this.router.navigate(['/auth']);
          return throwError(() => error);
        }),
        shareReplay(1),
      );
    }

    return this.inFlight$;
  }
}
