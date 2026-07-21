import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';
import { JWTPayload } from '../../admin/interfaces/jwt-payload.interface';
import { HttpClient, HttpContext } from '@angular/common/http';
import { LoginDto, LoginResDto, RegisterDto } from '../interfaces';
import { ServiceDoctor } from '../../doctors/service/service-doctor.service';
import { SKIP_ERROR_NOTIFICATION } from '../../shared/interceptors/error.interceptor';
import { SKIP_AUTH } from '../../shared/interceptors/auth-request.interceptor';
import { BehaviorSubject, Observable, catchError, map, of, tap } from 'rxjs';

const TOKEN_LS_KEY = environment.localStorage;
const URL = environment.url_project;

// Margen de seguridad: tratar el access token como vencido un poco antes de su `exp` real,
// para no disparar una request que el backend rechazaría por un pelo.
const EXPIRY_SKEW_SECONDS = 10;

@Injectable({ providedIn: 'root' })
export default class ServiceAuth {
  router = inject(Router)
  http = inject(HttpClient)
  serviceDoctor = inject(ServiceDoctor)

  private tokenSubject = new BehaviorSubject<string | null>(localStorage.getItem(TOKEN_LS_KEY));
  readonly tokenChanged$ = this.tokenSubject.asObservable();

  public getLocalStorage(): JWTPayload | null {
    const token = this.tokenSubject.value;
    if (!token) return null;

    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payloadBase64 = parts[1];
    try {
      const payloadJson = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(payloadJson) as JWTPayload;
    } catch {
      return null;
    }
  }

  public getTokenJwt(): string | null {
    return this.tokenSubject.value;
  }

  public isAccessTokenExpired(): boolean {
    const payload = this.getLocalStorage();
    if (!payload?.exp) return true;

    return Date.now() >= (payload.exp - EXPIRY_SKEW_SECONDS) * 1000;
  }

  public IsAuthenticated(): boolean {
    const payload = this.getLocalStorage();

    if (!payload) return false;
    if (this.isAccessTokenExpired()) return false;

    return payload?.role === 'ADMIN' || payload?.role === 'DOCTOR';
  }

  // Usado por los guards de rutas: si el access token venció pero puede haber una sesión server-side
  // vigente (cookie de refresh httpOnly), intenta renovarla antes de decidir si hay sesión o no.
  public ensureSession(): Observable<boolean> {
    if (!this.getTokenJwt()) return of(false);
    if (!this.isAccessTokenExpired()) return of(this.IsAuthenticated());

    return this.refresh().pipe(
      map(() => this.IsAuthenticated()),
      catchError(() => {
        this.clearSession();
        return of(false);
      }),
    );
  }

  public rolePersonal(): string | undefined | null {
    const role = this.getLocalStorage()?.role;

    return role;
  }

  public idPersonal(): number {
    const id = this.getLocalStorage()?.id;

    return id!;
  }

  public setSession(token: string): void {
    localStorage.setItem(TOKEN_LS_KEY, token);
    this.tokenSubject.next(token);
  }

  public clearSession(): void {
    localStorage.removeItem(TOKEN_LS_KEY);
    this.tokenSubject.next(null);
  }

  public logout(): void {
    this.http
      .post(
        `${URL}/auth/logout`,
        {},
        {
          withCredentials: true,
          context: new HttpContext().set(SKIP_ERROR_NOTIFICATION, true).set(SKIP_AUTH, true),
        },
      )
      .subscribe({
        next: () => this.finishLogout(),
        error: () => this.finishLogout(),
      });
  }

  private finishLogout(): void {
    this.clearSession();
    this.router.navigate(['/auth']);
  }

  public login(loginDto: LoginDto): Observable<LoginResDto> {
    return this.http
      .post<LoginResDto>(
        `${URL}/auth/login`,
        {
          ...loginDto
        },
        {
          withCredentials: true,
          context: new HttpContext().set(SKIP_ERROR_NOTIFICATION, true).set(SKIP_AUTH, true),
        },
      )
      .pipe(tap((res) => this.setSession(res.token)));
  }

  public refresh(): Observable<string> {
    return this.http
      .post<{ token: string }>(
        `${URL}/auth/refresh`,
        {},
        {
          withCredentials: true,
          context: new HttpContext().set(SKIP_ERROR_NOTIFICATION, true).set(SKIP_AUTH, true),
        },
      )
      .pipe(
        tap((res) => this.setSession(res.token)),
        map((res) => res.token),
      );
  }

  public register(registerDto: RegisterDto) {
    return this.http.post<RegisterDto>(`${URL}/auth`, {
      ...registerDto
    }, { context: new HttpContext().set(SKIP_ERROR_NOTIFICATION, true) })
  }

}
